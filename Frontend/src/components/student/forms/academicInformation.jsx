import React, { useState, useEffect, useRef } from "react";
import "../../../Student.css";
import { Container, Button, ToggleButton, ButtonGroup, Pagination } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import {
  ViewResult,
  BackButton,
  NextButton,
} from "../../common/seekappButton";
import StrandForm from "../strandForm";
import ShsSubject from "../shsSubject";
import LoadingSpinner from "../../common/LoadingSpinner";
import { clearAssessmentDraft } from "../assessmentDraft";
import { addResultToHistory } from "../assessmentHistory";

const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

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

const shrinkImage = (file, maxSide = 1600) =>
  new Promise((resolve) => {
    if (!file.type.startsWith("image/")) return resolve(file);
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


export function AcademicStrand({
  answers,
  onAnswer,
  onNext,
  onBack,
  isFirstStep,
}) {
  const [strands, setStrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [strandError, setStrandError] = useState("");

  const selectedStrand = answers?.strand ?? null;

  useEffect(() => {
    setLoading(true);
    fetch(`${BASEURL}/strands/`)
      .then((response) => {
        if (!response.ok) throw new Error("Failed to load strands");
        return response.json();
      })
      .then(setStrands)
      .catch(setError)
      .finally(() => setLoading(false));
  }, []);

  const handleNext = () => {
    if (!selectedStrand) {
      setStrandError("Please select your Senior High School strand.");
      return;
    }
    setStrandError("");
    onNext();
  };

  return (
    <Container className="px-4 px-md-0">
      <div className="bg-white border border-primary-subtle mx-auto m-3 w-md-75 p-md-5 p-4 text-start d-flex flex-column gap-3 rounded">
        <h3 className="text-primary-emphasis">Academic Information</h3>

        <div className="border border-primary-subtle p-3 rounded">
          <p>
            What strand did you take in Senior High School?{" "}
            <span className="text-danger">*</span>
          </p>

          {loading ? (
            <LoadingSpinner message="Loading strands..." fullScreen={false} />
          ) : error ? (
            <p className="text-danger mb-0">Error: {error.message}</p>
          ) : (
            <StrandForm
              strands={strands}
              selectedStrand={selectedStrand}
              setSelectedStrand={(id) => {
                setStrandError("");
                onAnswer("strand", id);
              }}
            />
          )}
        </div>

        {strandError && (
          <div className="alert alert-danger py-2 mb-0" role="alert">
            {strandError}
          </div>
        )}

        <div className="d-flex justify-content-end m-2">
          {!isFirstStep && <BackButton onBack={onBack} />}
          <NextButton onNext={handleNext} />
        </div>
      </div>
    </Container>
  );
}

export function Grade11Standing({ answers, onAnswer, onBack, isFirstStep }) {
  const navigate = useNavigate();
  const selectedStrand = answers?.strand ?? null;

  const [allStrandSubjects, setAllStrandSubjects] = useState([]);
  const [selectedGrade, setSelectedGrade] = useState(11);
  const [submitting, setSubmitting] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [ocrResults, setOcrResults] = useState(null);
  const [ocrError, setOcrError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const abortRef = useRef(null);
  const [ocrPage, setOcrPage] = useState(0);

  useEffect(() => {
    if (!selectedStrand) {
      setAllStrandSubjects([]);
      setOcrResults(null);
      return;
    }
    fetch(`${BASEURL}/subjects/?strand=${selectedStrand}`)
      .then((response) => {
        if (!response.ok) throw new Error("Failed to load strand subjects.");
        return response.json();
      })
      .then(setAllStrandSubjects)
      .catch((err) => {
        console.error("Error fetching strand subjects:", err);
        setAllStrandSubjects([]);
      });
  }, [selectedStrand]);

  useEffect(() => {
    if (!scanning) {
      setElapsed(0);
      return;
    }
    const timer = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [scanning]);

  const grade11Subjects = allStrandSubjects.filter(
    (s) => Number(s.grade_level) === 11,
  );
  const grade12Subjects = allStrandSubjects.filter(
    (s) => Number(s.grade_level) === 12,
  );
  const subjects = selectedGrade === 11 ? grade11Subjects : grade12Subjects;

  const missingGrade11 = grade11Subjects.filter(
    (s) => !hasEnteredGrade(answers?.[`subject-${s.id}`]),
  );
  const grade11Completed = grade11Subjects.length - missingGrade11.length;
  const grade12Completed = grade12Subjects.filter((s) =>
    hasEnteredGrade(answers?.[`subject-${s.id}`]),
  ).length;

  const getGradeVerification = (gradeLevel, expectedSubjects) => {
    const matchedById = new Map(
      (ocrResults || [])
        .filter(
          (item) => item.matched && Number(item.grade_level) === gradeLevel,
        )
        .map((item) => [Number(item.subject_id), item]),
    );

    const rows = expectedSubjects.map((subject) => {
      const result = matchedById.get(Number(subject.id));
      if (!result) return { ...subject, status: "not-detected" };
      if (!hasEnteredGrade(result.grade) && !hasEnteredGrade(result.grade_band))
        return { ...subject, status: "grade-missing" };
      return { ...subject, status: "matched" };
    });

    return {
      rows,
      matchedCount: rows.filter((r) => r.status === "matched").length,
      gradeMissingCount: rows.filter((r) => r.status === "grade-missing")
        .length,
      missingCount: rows.filter((r) => r.status === "not-detected").length,
      total: expectedSubjects.length,
    };
  };

  const ocrPanels = [
    { title: "Grade 11", level: 11, expected: grade11Subjects },
    { title: "Grade 12", level: 12, expected: grade12Subjects },
      ].filter((p) => p.expected.length > 0);

    const safeOcrIndex = Math.min(
      ocrPage,
        Math.max(ocrPanels.length - 1, 0),
    );

    const currentPanel = ocrPanels[safeOcrIndex];

    const v = currentPanel
      ? getGradeVerification(currentPanel.level, currentPanel.expected)
      : null;
      const hasIssues = v ? v.missingCount > 0 || v.gradeMissingCount > 0 : false;
      const percentage = v && v.total > 0 ? (v.matchedCount / v.total) * 100 : 0;

  const unmatchedSubjects = (ocrResults || []).filter((i) => !i.matched);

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
        throw new Error(`Server error (${res.status}). Please try again.`);
      }
      if (!res.ok) {
        throw new Error(
          data.error || data.detail || "Scan failed. Please try again.",
        );
      }

      const incoming = data.subjects ?? [];

      incoming.forEach((s) => {
        if (s.matched && s.subject_id != null && s.grade_band) {
          onAnswer(`subject-${Number(s.subject_id)}`, s.grade_band);
        }
      });

      setOcrResults((prev) => { 
        const existing = prev ?? [];
        const incomingIds = new Set(
          incoming
            .filter((s) => s.matched && s.subject_id != null)
            .map((s) => Number(s.subject_id)),
        );
        const kept = existing.filter(
          (item) =>
            !(
              item.matched &&
              item.subject_id != null &&
              incomingIds.has(Number(item.subject_id))
            ),
        );
        return [...kept, ...incoming];
      });
      setOcrPage(0);
    } catch (err) {
      setOcrError(err.name === "AbortError" ? "Scan cancelled." : err.message);
    } finally {
      setScanning(false);
      abortRef.current = null;
    }
  };

  const hasScannedBefore = Array.isArray(ocrResults) && ocrResults.length > 0;
  const uploadButtonLabel = hasScannedBefore
    ? "Upload Another G11/G12 Card"
    : "Upload G11/G12 Card";

  const handleSubmit = async () => {
    setSubmitError("");

    if (!selectedStrand) {
      setSubmitError("Please go back and select your Senior High School strand.");
      return;
    }
    if (missingGrade11.length > 0) {
      setSelectedGrade(11);
      setSubmitError("Please enter grades for all Grade 11 subjects.");
      return;
    }

    const riasec_answers = Object.entries(answers || {})
      .filter(([key, value]) => /^\d+$/.test(key) && hasEnteredGrade(value))
      .map(([key, value]) => ({ question: Number(key), value: Number(value) }));

    // only subjects that belong to the CURRENT strand
    const allowedIds = new Set(allStrandSubjects.map((s) => Number(s.id)));

    const enteredGrades = Object.entries(answers || {})
      .filter(([key, value]) => {
        if (!key.startsWith("subject-")) return false;
        const id = Number(key.slice("subject-".length));
        return allowedIds.has(id) && hasEnteredGrade(value);
      })
      .map(([key, value]) => ({
        subject: Number(key.slice("subject-".length)),
        grade_band: value,
        midpoint: getMidpoint(value),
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
      console.error("Submission error:", err);
      setSubmitError(
        "Unable to submit your assessment right now. Please check your entries and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container className="px-4 px-md-0">
      <div className="bg-white border border-primary-subtle mx-auto m-3 w-md-75 p-md-5 p-4 text-start d-flex flex-column gap-3 rounded">
        <h3 className="text-primary-emphasis">Academic Information</h3>

        {!selectedStrand ? (
          <p className="text-danger">
            No strand selected. Please go back and choose your strand.
          </p>
        ) : (
          <>
            <div className="d-flex justify-content-end align-items-center flex-wrap gap-2">
              {!scanning ? (
                <small className="text-muted">
                  Optional — scan report card to auto-fill grades
                </small>
              ) : (
                <>
                  <small className="text-muted">
                    Scanning... {elapsed}s (up to 1 min)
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
                disabled={scanning}
              >
                {scanning ? "Scanning..." : uploadButtonLabel}
              </Button>
            </div>

            {ocrError && <p className="text-danger mb-0">{ocrError}</p>}

            {ocrResults && currentPanel && v && (
              <>
                <div className="border rounded p-3">
                  <h5 className="mb-3">
                    {currentPanel.title} — OCR Verification{" "}
                    <small className="text-muted">
                      (Page {safeOcrIndex + 1} of {ocrPanels.length})
                    </small>
                  </h5>

                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <strong>Subjects matched</strong>
                    <span className="badge bg-success-subtle text-success">
                      {v.matchedCount} / {v.total}
                    </span>
                  </div>

                  <div className="progress mb-3" style={{ height: "10px" }}>
                    <div
                      className="progress-bar bg-success"
                      role="progressbar"
                      style={{ width: `${percentage}%` }}
                      aria-valuenow={v.matchedCount}
                      aria-valuemin="0"
                      aria-valuemax={v.total}
                    />
                  </div>

                  {v.rows.map((subject) => (
                    <div
                      key={subject.id}
                      className="d-flex justify-content-between align-items-center border-bottom py-2 gap-2"
                    >
                      <span
                        className={
                          subject.status === "matched"
                            ? "text-success"
                            : subject.status === "grade-missing"
                              ? "text-warning"
                              : "text-danger"
                        }
                      >
                        <i
                          className={`bi ${
                            subject.status === "matched"
                              ? "bi-check-circle"
                              : "bi-exclamation-circle"
                          } me-2`}
                        />
                        {subject.name}
                      </span>
                      <small
                        className={
                          subject.status === "matched"
                            ? "text-success"
                            : subject.status === "grade-missing"
                              ? "text-warning"
                              : "text-danger"
                        }
                      >
                        {subject.status === "matched" && "Matched"}
                        {subject.status === "not-detected" && "Not detected"}
                        {subject.status === "grade-missing" && "Grade not detected"}
                      </small>
                    </div>
                  ))}

                  {hasIssues ? (
                    <p className="text-warning-emphasis small mt-3 mb-0">
                      <i className="bi bi-exclamation-triangle me-2" />
                      {currentPanel.level === 12 && v.matchedCount === 0
                        ? "No Grade 12 subjects were detected. Grade 12 is optional, so you can skip it or enter the grades manually below."
                        : "Some subjects were not detected. Check that you selected the correct strand and uploaded the matching report card, or enter those grades manually below."}
                    </p>
                  ) : (
                    <p className="text-success fw-semibold mt-3 mb-0">
                      <i className="bi bi-check-circle me-2" />
                      All {currentPanel.title} subjects were matched successfully!
                    </p>
                  )}
                </div>

                {ocrPanels.length > 1 && (
                  <Pagination className="justify-content-center mb-0">
                    <Pagination.Prev
                      disabled={safeOcrIndex === 0}
                      onClick={() => setOcrPage(safeOcrIndex - 1)}
                    />
                    {ocrPanels.map((panel, index) => (
                      <Pagination.Item
                        key={panel.level}
                        active={index === safeOcrIndex}
                        onClick={() => setOcrPage(index)}
                      >
                        {index + 1}
                      </Pagination.Item>
                    ))}
                    <Pagination.Next
                      disabled={safeOcrIndex === ocrPanels.length - 1}
                      onClick={() => setOcrPage(safeOcrIndex + 1)}
                    />
                  </Pagination>
                )}

                {unmatchedSubjects.length > 0 && (
                  <div>
                    <small className="fw-semibold">Unrecognized rows (ignored):</small>
                    <ul className="mb-0">
                      {unmatchedSubjects.map((item, index) => (
                        <li key={index} className="text-danger">
                          {item.extracted_name}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <p className="text-muted small mb-0">
                  Please review the populated grades and correct any errors before
                  submitting.
                </p>
              </>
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
                      {grades.value === 11 && (
                        <span className="text-danger ms-1">*</span>
                      )}
                    </ToggleButton>
                  ))}
                </ButtonGroup>
              </div>

              {selectedGrade === 11 ? (
                <p
                  className={`small mb-3 ${
                    missingGrade11.length === 0 ? "text-success" : "text-muted"
                  }`}
                >
                  <strong>Required:</strong> Grade 11 subjects (
                  {grade11Completed} of {grade11Subjects.length} completed).
                </p>
              ) : (
                <p className="small text-muted mb-3">
                  <strong>Optional:</strong> Grade 12 grades ({grade12Completed}{" "}
                  of {grade12Subjects.length} entered).
                </p>
              )}

              <ShsSubject
                subjects={subjects}
                grades={answers}
                onGrade={onAnswer}
              />
            </div>
          </>
        )}

        <p className="text-muted small mt-3 mb-0">
          Note: Recommendations are limited to 10 available college programs.
          University currently covers institutions in Biñan, Santa Rosa,
          Cabuyao, and Calamba only.
        </p>

        {submitError && (
          <div className="alert alert-danger py-2 mb-0" role="alert">
            {submitError}
          </div>
        )}

        <div className="d-flex justify-content-end m-2">
          {!isFirstStep && <BackButton onBack={onBack} />}
          <ViewResult onNext={handleSubmit} disabled={submitting} />
        </div>
      </div>
    </Container>
  );
}