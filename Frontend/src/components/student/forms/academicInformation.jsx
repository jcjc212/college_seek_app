import React, { useState, useEffect, useRef } from "react";
import "../../../Student.css";
import { Container, Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { ViewResult, BackButton, NextButton } from "../../common/seekappButton";
import StrandForm from "../strandForm";
import ShsSubject from "../shsSubject";
import LoadingSpinner from "../../common/LoadingSpinner";
import { clearAssessmentDraft } from "../assessmentDraft";
import { addResultToHistory } from "../assessmentHistory";
import { authHeaders } from "../authContext";

const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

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
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(img.src);
      canvas.toBlob((blob) => resolve(blob || file), "image/jpeg", 0.85);
    };
    img.onerror = () => resolve(file);
    img.src = URL.createObjectURL(file);
  });

function useStrandSubjects(selectedStrand) {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(Boolean(selectedStrand));

  useEffect(() => {
    if (!selectedStrand) {
      setSubjects([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    fetch(`${BASEURL}/subjects/?strand=${selectedStrand}`)
      .then((response) => {
        if (!response.ok) throw new Error("Failed to load strand subjects.");
        return response.json();
      })
      .then((data) => {
        if (!cancelled) setSubjects(data);
      })
      .catch((err) => {
        console.error("Error fetching strand subjects:", err);
        if (!cancelled) setSubjects([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedStrand]);

  return { subjects, loading };
}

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

function GradeLevelPage({
  level,
  answers,
  onAnswer,
  onNext,
  onBack,
  isFirstStep,
}) {
  const navigate = useNavigate();
  const isFinal = level === 12;
  const selectedStrand = answers?.strand ?? null;
  const { subjects: allStrandSubjects, loading: subjectsLoading } =
    useStrandSubjects(selectedStrand);

  const [submitting, setSubmitting] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [ocrResults, setOcrResults] = useState(null);
  const [ocrError, setOcrError] = useState("");
  const [pageError, setPageError] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const abortRef = useRef(null);

  useEffect(() => {
    if (!scanning) {
      setElapsed(0);
      return;
    }
    const timer = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [scanning]);

  const levelSubjects = allStrandSubjects.filter(
    (s) => Number(s.grade_level) === level,
  );
  const grade11Subjects = allStrandSubjects.filter(
    (s) => Number(s.grade_level) === 11,
  );

  const missingThisLevel = levelSubjects.filter(
    (s) => !hasEnteredGrade(answers?.[`subject-${s.id}`]),
  );
  const missingGrade11 = grade11Subjects.filter(
    (s) => !hasEnteredGrade(answers?.[`subject-${s.id}`]),
  );
  const completed = levelSubjects.length - missingThisLevel.length;

  const matchedById = new Map(
    (ocrResults || [])
      .filter((item) => item.matched && Number(item.grade_level) === level)
      .map((item) => [Number(item.subject_id), item]),
  );

  const rows = levelSubjects.map((subject) => {
    const result = matchedById.get(Number(subject.id));
    if (!result) return { ...subject, status: "not-detected" };
    if (!hasEnteredGrade(result.grade) && !hasEnteredGrade(result.grade_band))
      return { ...subject, status: "grade-missing" };
    return { ...subject, status: "matched" };
  });

  const matchedCount = rows.filter((r) => r.status === "matched").length;
  const hasIssues = rows.some((r) => r.status !== "matched");
  const percentage =
    levelSubjects.length > 0 ? (matchedCount / levelSubjects.length) * 100 : 0;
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
      formData.append("grade_level", level);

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

      const incoming = (data.subjects ?? []).filter(
        (s) => !s.matched || Number(s.grade_level) === level,
      );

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
    } catch (err) {
      setOcrError(err.name === "AbortError" ? "Scan cancelled." : err.message);
    } finally {
      setScanning(false);
      abortRef.current = null;
    }
  };

  const hasScannedBefore = Array.isArray(ocrResults) && ocrResults.length > 0;
  const uploadButtonLabel = hasScannedBefore
    ? `Upload Another Grade ${level} Card`
    : `Upload Grade ${level} Card`;

  const handleNext = () => {
    if (subjectsLoading) return;
    if (missingThisLevel.length > 0) {
      setPageError("Please enter grades for all Grade 11 subjects.");
      return;
    }
    setPageError("");
    onNext();
  };

  const handleSubmit = async () => {
    if (subjectsLoading) return;
    setPageError("");

    if (!selectedStrand) {
      setPageError("Please go back and select your Senior High School strand.");
      return;
    }
    if (missingGrade11.length > 0) {
      setPageError(
        "Some Grade 11 grades are missing. Please go back and complete them.",
      );
      return;
    }

    const riasec_answers = Object.entries(answers || {})
      .filter(([key, value]) => /^\d+$/.test(key) && hasEnteredGrade(value))
      .map(([key, value]) => ({ question: Number(key), value: Number(value) }));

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
        headers: {
          "Content-Type": "application/json",
          ...authHeaders(),
        },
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
      setPageError(
        "Unable to submit your assessment right now. Please check your entries and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  /* ---------- render ---------- */
  const statusColor = (status) =>
    status === "matched"
      ? "text-success"
      : status === "grade-missing"
        ? "text-warning"
        : "text-danger";

  return (
    <Container className="px-4 px-md-0">
      <div className="bg-white border border-primary-subtle mx-auto m-3 w-md-75 p-md-5 p-4 text-start d-flex flex-column gap-3 rounded">
        <h3 className="text-primary-emphasis">
          Academic Information — Grade {level}{" "}
          <small className="text-muted fs-6">
            ({level === 11 ? "Required" : "Optional"})
          </small>
        </h3>

        {!selectedStrand ? (
          <p className="text-danger">
            No strand selected. Please go back and choose your strand.
          </p>
        ) : subjectsLoading ? (
          <LoadingSpinner
            message={`Loading Grade ${level} subjects...`}
            fullScreen={false}
          />
        ) : levelSubjects.length === 0 ? (
          <p className="text-muted">
            No Grade {level} subjects are listed for your strand.
            {level === 12 && " You can submit now."}
          </p>
        ) : (
          <>
            {!selectedStrand ? (
              <p className="text-danger">
                No strand selected. Please go back and choose your strand.
              </p>
            ) : levelSubjects.length === 0 ? (
              <p className="text-muted">
                No Grade {level} subjects are listed for your strand.
                {level === 12 && " You can submit now."}
              </p>
            ) : (
              <>
                <div className="d-flex justify-content-end align-items-center flex-wrap gap-2">
                  {!scanning ? (
                    <small className="text-muted">
                      Optional — scan your Grade {level} report card to
                      auto-fill grades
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
                    id={`reportCard-${level}`}
                    accept="image/jpeg,image/png,application/pdf"
                    hidden
                    onChange={handleScan}
                  />
                  <Button
                    onClick={() =>
                      document.getElementById(`reportCard-${level}`).click()
                    }
                    disabled={scanning}
                  >
                    {scanning ? "Scanning..." : uploadButtonLabel}
                  </Button>
                </div>

                {ocrError && <p className="text-danger mb-0">{ocrError}</p>}

                {ocrResults && (
                  <>
                    <div className="border rounded p-3">
                      <h5 className="mb-3">Grade {level} — OCR Verification</h5>

                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <strong>Subjects matched</strong>
                        <span className="badge bg-success-subtle text-success">
                          {matchedCount} / {levelSubjects.length}
                        </span>
                      </div>

                      <div className="progress mb-3" style={{ height: "10px" }}>
                        <div
                          className="progress-bar bg-success"
                          role="progressbar"
                          style={{ width: `${percentage}%` }}
                          aria-valuenow={matchedCount}
                          aria-valuemin="0"
                          aria-valuemax={levelSubjects.length}
                        />
                      </div>

                      {rows.map((subject) => (
                        <div
                          key={subject.id}
                          className="d-flex justify-content-between align-items-center border-bottom py-2 gap-2"
                        >
                          <span className={statusColor(subject.status)}>
                            <i
                              className={`bi ${
                                subject.status === "matched"
                                  ? "bi-check-circle"
                                  : "bi-exclamation-circle"
                              } me-2`}
                            />
                            {subject.name}
                          </span>
                          <small className={statusColor(subject.status)}>
                            {subject.status === "matched" && "Matched"}
                            {subject.status === "not-detected" &&
                              "Not detected"}
                            {subject.status === "grade-missing" &&
                              "Grade not detected"}
                          </small>
                        </div>
                      ))}

                      {hasIssues ? (
                        <p className="text-warning-emphasis small mt-3 mb-0">
                          <i className="bi bi-exclamation-triangle me-2" />
                          Some subjects were not detected. Check that you
                          selected the correct strand and uploaded your Grade{" "}
                          {level} report card, or enter those grades manually
                          below.
                        </p>
                      ) : (
                        <p className="text-success fw-semibold mt-3 mb-0">
                          <i className="bi bi-check-circle me-2" />
                          All Grade {level} subjects were matched successfully!
                        </p>
                      )}
                    </div>

                    {unmatchedSubjects.length > 0 && (
                      <div>
                        <small className="fw-semibold">
                          Unrecognized rows (ignored):
                        </small>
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
                      Please review the populated grades and correct any errors
                      before continuing.
                    </p>
                  </>
                )}

                <div className="border border-primary-subtle p-3 rounded">
                  <p>What grades did you get in each Grade {level} subject?</p>

                  <p
                    className={`small mb-3 ${
                      missingThisLevel.length === 0
                        ? "text-success"
                        : "text-muted"
                    }`}
                  >
                    <strong>{level === 11 ? "Required" : "Optional"}:</strong>{" "}
                    {completed} of {levelSubjects.length}{" "}
                    {level === 11 ? "completed" : "entered"}.
                  </p>

                  {level === 12 && (
                    <div className="alert alert-info py-2 small" role="note">
                      <strong>Note:</strong> This is only optional. If you don't
                      have any grades for the following subjects below, you may
                      proceed to "View Result".
                    </div>
                  )}

                  <ShsSubject
                    subjects={levelSubjects}
                    grades={answers}
                    onGrade={onAnswer}
                  />
                </div>
              </>
            )}

            {isFinal && (
              <p className="text-muted small mt-3 mb-0">
                Note: Recommendations are limited to 10 available college
                programs. University currently covers institutions in Biñan,
                Santa Rosa, Cabuyao, and Calamba only.
              </p>
            )}

            {pageError && (
              <div className="alert alert-danger py-2 mb-0" role="alert">
                {pageError}
              </div>
            )}
          </>
        )}

        <div className="d-flex justify-content-end m-2">
          {!isFirstStep && <BackButton onBack={onBack} />}
          {isFinal ? (
            <ViewResult onNext={handleSubmit} disabled={submitting} />
          ) : (
            <NextButton onNext={handleNext} />
          )}
        </div>
      </div>
    </Container>
  );
}

export function Grade11Standing(props) {
  return <GradeLevelPage level={11} {...props} />;
}

export function Grade12Standing(props) {
  return <GradeLevelPage level={12} {...props} />;
}
