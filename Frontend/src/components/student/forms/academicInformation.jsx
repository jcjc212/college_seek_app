import React from "react";
import "../../../Student.css";
import { Container, Button, ToggleButton, ButtonGroup } from "react-bootstrap";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ViewResult, BackButton } from "../../common/seekappButton";
import StrandForm from "../strandForm";
import ShsSubject from "../shsSubject";
import LoadingSpinner from "../../common/LoadingSpinner";
import { clearAssessmentDraft } from "../assessmentDraft";
import { addResultToHistory } from "../assessmentHistory";

const gradeOpt = [
  { name: "Grade 11", value: 11 },
  { name: "Grade 12", value: 12 },
];

const RANGE_MIDPOINTS = {
  "90-100": 95,
  "90 – 100": 95,
  "85-89": 87,
  "85 – 89": 87,
  "80-84": 82,
  "80 – 84": 82,
  "75-79": 77,
  "75 – 79": 77,
  "below-75": 72,
  "Below 75": 72,
};

const getMidpoint = (band) => {
  if (band === null || band === undefined || band === "") return null;
  const key = String(band).trim();
  if (key in RANGE_MIDPOINTS) return RANGE_MIDPOINTS[key];
  const num = Number(key);
  if (!Number.isNaN(num) && key !== "") {
    if (num >= 90) return 95;
    if (num >= 85) return 87;
    if (num >= 80) return 82;
    if (num >= 75) return 77;
    return 70;
  }
  return null;
};

const hasEnteredGrade = (val) =>
  val !== undefined && val !== null && String(val).trim() !== "";

function AcademicInformation({
  answers,
  onAnswer,
  onNext,
  onBack,
  isFirstStep,
  isLastStep,
}) {
  const navigate = useNavigate();
  const [strands, setStrands] = useState([]);
  const [allStrandSubjects, setAllStrandSubjects] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedGrade, setSelectedGrade] = useState(11);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [ocrResults, setOcrResults] = useState(null);
  const [ocrError, setOcrError] = useState("");

  const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;
  const selectedStrand = answers?.strand ?? null;

  const grade11Subjects = allStrandSubjects.filter(
    (s) => Number(s.grade_level) === 11,
  );
  const missingGrade11 = grade11Subjects.filter(
    (s) => !hasEnteredGrade(answers?.[`subject-${s.id}`]),
  );
  const allGrade11Answered =
    grade11Subjects.length === 0 || missingGrade11.length === 0;

  const handleSubmit = async () => {
    if (!selectedStrand) {
      alert("Please select your Senior High School strand.");
      return;
    }

    if (missingGrade11.length > 0) {
      setSelectedGrade(11);
      alert(
        `Please enter grades for all Grade 11 subjects (${missingGrade11.length} remaining). Grade 12 grades are optional.`,
      );
      return;
    }

    const riasec_answers = Object.entries(answers || {})
      .filter(([key, value]) => /^\d+$/.test(key) && hasEnteredGrade(value))
      .map(([key, value]) => ({
        question: Number(key),
        value: Number(value),
      }));

    const grades = Object.entries(answers || {})
      .filter(([key, value]) => {
        if (!key.startsWith("subject-")) return false;
        const rawId = key.slice("subject-".length);
        const subjectId = Number(rawId);
        return (
          /^\d+$/.test(rawId) &&
          Number.isSafeInteger(subjectId) &&
          subjectId > 0 &&
          hasEnteredGrade(value)
        );
      })
      .map(([key, value]) => ({
        subject: Number(key.slice("subject-".length)),
        grade_band: value,
      }));

    const enteredGrades = grades
      .map((g) => ({
        subject: g.subject,
        grade_band: g.grade_band,
        midpoint: getMidpoint(g.grade_band),
      }))
      .filter((g) => g.midpoint !== null);

    const grade_average =
      enteredGrades.length > 0
        ? Number(
            (
              enteredGrades.reduce((sum, g) => sum + g.midpoint, 0) /
              enteredGrades.length
            ).toFixed(2),
          )
        : null;

    setSubmitting(true);

    try {
      const res = await fetch(`${BASEURL}/submissions/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          strand: selectedStrand,
          riasec_answers,
          grades: enteredGrades.map(({ subject, grade_band }) => ({
            subject,
            grade_band,
          })),
          grade_average,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        console.error("Backend validation errors:", data);
        throw new Error(JSON.stringify(data, null, 2));
      }

      addResultToHistory(data.result_id);
      clearAssessmentDraft();
      navigate(`/results/${data.result_id}`);
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetch(`${BASEURL}/strands/`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load strands");
        }
        return response.json();
      })
      .then(setStrands)
      .catch(setError)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedStrand) {
      setAllStrandSubjects([]);
      setSubjects([]);
      return;
    }
    fetch(`${BASEURL}/subjects/?strand=${selectedStrand}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load subjects");
        }
        return response.json();
      })
      .then((data) => {
        setAllStrandSubjects(data);
        setSubjects(
          data.filter((s) => Number(s.grade_level) === selectedGrade),
        );
      })
      .catch((error) => {
        console.error("Error fetching subjects:", error);
        setAllStrandSubjects([]);
        setSubjects([]);
      });
  }, [selectedStrand]);

  useEffect(() => {
    setSubjects(
      allStrandSubjects.filter((s) => Number(s.grade_level) === selectedGrade),
    );
  }, [allStrandSubjects, selectedGrade]);

  const handleScan = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setScanning(true);
    setOcrError("");
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const upload = await shrinkImage(file);
      const formData = new FormData();
      formData.append(
        "file",
        upload,
        file.type.startsWith("image/") ? "report-card.jpg" : file.name,
      );
      formData.append("strand", selectedStrand);

      const res = await fetch(`${BASEURL}/scan-report-card/`, {
        method: "POST",
        body: formData,
        signal: controller.signal,
      });

      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        console.error("Server sent non-JSON:", res.status, text.slice(0, 500));
        throw new Error(
          `Server error (${res.status}). Check the Django terminal.`,
        );
      }
      if (!res.ok)
        throw new Error(data.error || "Scan failed. Please try again.");

      const incoming = data.subjects || [];
      incoming.forEach((s) => {
        if (s.matched && s.subject_id != null && s.grade_band) {
          onAnswer(`subject-${Number(s.subject_id)}`, s.grade_band);
        }
      });

      setOcrResults((prev) => {
        const existing = prev ?? [];
        const incomingMatchedIds = new Set(
          incoming
            .filter((s) => s.matched && s.subject_id != null)
            .map((s) => Number(s.subject_id)),
        );
        const kept = existing.filter(
          (item) =>
            !(
              item.matched &&
              item.subject_id != null &&
              incomingMatchedIds.has(Number(item.subject_id))
            ),
        );
        return [...kept, ...incoming];
      });
    } catch (err) {
      setOcrError(err.name === "AbortError" ? "Scan cancelled." : err.message);
    } finally {
      setScanning(false);
      abortRef.current = null;
    }
  };

  const abortRef = useRef(null);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!scanning) {
      setElapsed(0);
      return;
    }
    const timer = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [scanning]);

  const shrinkImage = (file, maxSide = 1600) =>
    new Promise((resolve) => {
      if (!file.type.startsWith("image/")) return resolve(file); // PDFs pass through
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas
          .getContext("2d")
          .drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(img.src);
        canvas.toBlob((blob) => resolve(blob || file), "image/jpeg", 0.85);
      };
      img.onerror = () => resolve(file);
      img.src = URL.createObjectURL(file);
    });

  const hasScannedBefore = Array.isArray(ocrResults) && ocrResults.length > 0;
  const uploadButtonLabel = hasScannedBefore
    ? "Upload Another G11/G12 Card"
    : "Upload G11/G12 Card";

  return (
    <Container className="px-4 px-md-0">
      <div className="bg-white border border-primary-subtle mx-auto m-3 w-md-75 p-md-5 p-4 text-start d-flex flex-column gap-3 rounded">
        <h3 className="text-primary-emphasis">Academic Information</h3>

        <div className="border border-primary-subtle p-3 rounded">
          <p>What strand did you take in Senior High School?</p>
          <StrandForm
            strands={strands}
            selectedStrand={selectedStrand}
            setSelectedStrand={(id) => onAnswer("strand", id)}
          />
        </div>

        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <small className="text-muted">
            Optional — upload photo/s of your report card to automatically scan
            your subjects and grades
          </small>

          <div className="d-flex align-items-center gap-2 ms-auto">
            {scanning && (
              <>
                <small className="text-muted">
                  Scanning... {elapsed}s (this can take up to a minute)
                </small>
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={() => abortRef.current?.abort()}
                >
                  Cancel
                </Button>
              </>
            )}
            <input
              type="file"
              id="reportCard"
              accept="image/jpeg,image/png,application/pdf"
              hidden
              onChange={handleScan}
            />

            <Button
              onClick={() => document.getElementById("reportCard").click()}
              disabled={scanning || !selectedStrand}
            >
              {scanning ? "Scanning..." : uploadButtonLabel}
            </Button>
          </div>
        </div>

        {ocrError && <p className="text-danger">{ocrError}</p>}

        {ocrResults && (
          <div className="border border-success rounded p-3 my-3">
            <h5>Recognized Subjects and Grades</h5>

            {ocrResults.length === 0 ? (
              <p className="text-muted">
                No subjects or grades were recognized.
              </p>
            ) : (
              ocrResults.map((item, index) => (
                <div
                  key={index}
                  className="d-flex justify-content-between align-items-center border-bottom py-2"
                >
                  <div>
                    <p className="mb-0">{item.extracted_name}</p>

                    {item.matched && (
                      <small className="text-success">
                        Matched: {item.subject_name}
                      </small>
                    )}

                    {!item.matched && (
                      <small className="text-danger">
                        No matching subject found
                      </small>
                    )}
                  </div>

                  <div className="text-end">
                    <strong>{item.grade}</strong>
                    {item.matched && (
                      <small className="d-block text-success">Populated</small>
                    )}
                  </div>
                </div>
              ))
            )}

            <p className="text-muted mt-3 mb-0">
              Review or edit your grades before submitting.
            </p>
          </div>
        )}

        <div className="border border-primary-subtle p-3 rounded">
          <p>What grades did you get in each subject?</p>

          <div className="d-flex justify-content-center my-4">
            <ButtonGroup className="w-100">
              {gradeOpt.map((grades) => (
                <ToggleButton
                  key={grades.value}
                  id={`grades-${grades.value}`}
                  type="radio"
                  variant="grade"
                  className="flex-fill"
                  name="grade"
                  value={grades.value}
                  checked={selectedGrade === grades.value}
                  onChange={() => setSelectedGrade(grades.value)}
                >
                  {grades.name}
                </ToggleButton>
              ))}
            </ButtonGroup>
          </div>

          {!selectedStrand ? (
            <p className="text-muted">
              Select your strand to see your subjects.
            </p>
          ) : (
            <ShsSubject
              subjects={subjects}
              grades={answers}
              onGrade={onAnswer}
            />
          )}
        </div>
        <p className="text-muted small mt-3">
          Note: Recommendations are limited to 10 available college programs.
          University currently covers institutions in Biñan, Santa Rosa,
          Cabuyao, and Calamba only.
        </p>

        <div className="d-flex justify-content-end m-2">
          {!isFirstStep && <BackButton onBack={onBack} />}
          <ViewResult
            onNext={handleSubmit}
            disabled={submitting || !selectedStrand || !allGrade11Answered}
          />
        </div>
      </div>
    </Container>
  );
}

export default AcademicInformation;
