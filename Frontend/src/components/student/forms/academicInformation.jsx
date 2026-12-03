import React from "react";
import "../../../Student.css";
import { Container, Button, ToggleButton, ButtonGroup } from "react-bootstrap";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ViewResult, BackButton } from "../../common/seekappButton";
import StrandForm from "../strandForm";
import ShsSubject from "../shsSubject";

const gradeOpt = [
  { name: "Grade 11", value: 11 },
  { name: "Grade 12", value: 12 },
];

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
  const [subjects, setSubjects] = useState([]);
  const [selectedGrade, setSelectedGrade] = useState(11);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [ocrResults, setOcrResults] = useState(null);
  const [ocrError, setOcrError] = useState("");

  const handleSubmit = async () => {
    const riasec_answers = Object.entries(answers || {})
      .filter(
        ([key, value]) => /^\d+$/.test(key) && value !== "" && value != null,
      )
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
          value !== "" &&
          value != null
        );
      })
      .map(([key, value]) => ({
        subject: Number(key.slice("subject-".length)),
        grade_band: value,
      }));

    setSubmitting(true);

    try {
      const res = await fetch(`${BASEURL}/api/submissions/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          strand: answers.strand,
          riasec_answers,
          grades,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        console.error("Backend validation errors:", data);
        throw new Error(JSON.stringify(data, null, 2));
      }

      navigate(`/results/${data.result_id}`);
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

  const selectedStrand = answers.strand ?? null;

  useEffect(() => {
    setLoading(true);
    fetch(`${BASEURL}/api/strands/`)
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
      setSubjects([]);
      return;
    }
    fetch(
      `${BASEURL}/api/subjects/?strand=${selectedStrand}&grade_level=${selectedGrade}`,
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load subjects");
        }
        return response.json();
      })
      .then(setSubjects)
      .catch((error) => {
        console.error("Error fetching subjects:", error);
        setSubjects([]);
      });
  }, [selectedStrand, selectedGrade]);

  const handleScan = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setScanning(true);
    setOcrError("");
    setOcrResults(null);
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

      const res = await fetch(`${BASEURL}/api/scan-report-card/`, {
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

      data.subjects.forEach((s) => {
        if (s.matched && s.subject_id != null && s.grade_band) {
          onAnswer(`subject-${Number(s.subject_id)}`, s.grade_band);
        }
      });
      setOcrResults(data.subjects);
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

        <div className="d-flex justify-content-end align-items-center gap-2">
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
            {scanning ? "Scanning..." : "Upload Report Card"}
          </Button>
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
              Please review the populated grades and correct any errors before
              submitting.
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

        <div className="d-flex justify-content-end m-2">
          {!isFirstStep && <BackButton onBack={onBack} />}
          <ViewResult
            onNext={handleSubmit}
            disabled={submitting || !answers.strand}
          />
        </div>
      </div>
    </Container>
  );
}

export default AcademicInformation;
