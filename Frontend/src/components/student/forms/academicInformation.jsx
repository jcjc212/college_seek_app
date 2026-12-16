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
  const [submitError, setSubmitError] = useState("");

  const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;
  const selectedStrand = answers?.strand ?? null;

  const grade11Subjects = allStrandSubjects.filter(
    (subject) => Number(subject.grade_level) === 11,
  );

  const grade12Subjects = allStrandSubjects.filter(
    (subject) => Number(subject.grade_level) === 12,
  );

  const getGradeVerification = (gradeLevel, expectedSubjects) => {
    const gradeResults = (ocrResults || []).filter(
      (item) => item.matched && Number(item.grade_level) === gradeLevel,
    );

    const matchedById = new Map(
      gradeResults.map((item) => [Number(item.subject_id), item]),
    );

    const rows = expectedSubjects.map((subject) => {
      const result = matchedById.get(Number(subject.id));

      if (!result) {
        return { ...subject, status: "not-detected", grade: null };
      }

      if (
        result.grade === null ||
        result.grade === undefined ||
        result.grade === ""
      ) {
        return {
          ...subject,
          status: "grade-missing",
          grade: null,
        };
      }

      return {
        ...subject,
        status: "matched",
        grade: result.grade,
      };
    });

    const matchedCount = rows.filter(
      (item) => item.status !== "not-detected",
    ).length;

    const gradeMissingCount = rows.filter(
      (item) => item.status === "grade-missing",
    ).length;

    const missingCount = rows.filter(
      (item) => item.status === "not-detected",
    ).length;

    return {
      rows,
      matchedCount: rows.filter((item) => item.status !== "not-detected")
        .length,
      gradeMissingCount: rows.filter((item) => item.status === "grade-missing")
        .length,
      missingCount: rows.filter((item) => item.status === "not-detected")
        .length,
      total: expectedSubjects.length,
    };
  };

  const missingGrade11 = grade11Subjects.filter(
    (s) => !hasEnteredGrade(answers?.[`subject-${s.id}`]),
  );

  const allGrade11Answered =
    grade11Subjects.length === 0 || missingGrade11.length === 0;

  const grade11Completed = grade11Subjects.length - missingGrade11.length;

  const grade12Completed = grade12Subjects.filter((s) =>
    hasEnteredGrade(answers?.[`subject-${s.id}`]),
  ).length;

  const handleSubmit = async () => {
    setSubmitError("");
    if (!selectedStrand) {
      setSubmitError("Please select your Senior High School strand.");
      return;
    }

    if (missingGrade11.length > 0) {
      setSelectedGrade(11);
      setSubmitError(`Please enter grades for all Grade 11 subjects`);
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
      console.error("Submission error:", err);
      setSubmitError(
        "Unable to submit your assessment right now. Please check your entries and try again.",
      );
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
  }, [BASEURL]);

  useEffect(() => {
    if (!selectedStrand) {
      setAllStrandSubjects([]);
      setOcrResults(null);
      return;
    }

    fetch(`${BASEURL}/subjects/?strand=${selectedStrand}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load strand subjects.");
        }
        return response.json();
      })
      .then(setAllStrandSubjects)
      .catch((error) => {
        console.error("Error fetching all strand subjects:", error);
        setAllStrandSubjects([]);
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

      const incoming = Array.isArray(data.subjects) ? data.subjects : [];

      incoming.forEach((s) => {
        if (s.matched && s.grade_band) {
          onAnswer(`subject-${s.subject_id}`, s.grade_band);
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
              setSelectedStrand={(id) => onAnswer("strand", id)}
            />
          )}
        </div>

        {/* Everything below stays completely hidden until a strand is selected */}
        {selectedStrand && (
          <>
            <div className="d-flex justify-content-end align-items-center flex-wrap gap-2">
              {!scanning && (
                <small className="text-muted">
                  Optional — scan report card to auto-fill grades
                </small>
              )}
              {scanning && (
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

            {ocrError && <p className="text-danger">{ocrError}</p>}

            {ocrResults && (
              <>
                {[
                  {
                    title: "Grade 11",
                    gradeLevel: 11,
                    expectedSubjects: grade11Subjects,
                  },
                  {
                    title: "Grade 12",
                    gradeLevel: 12,
                    expectedSubjects: grade12Subjects,
                  },
                ].map((grade) => {
                  const verification = getGradeVerification(
                    grade.gradeLevel,
                    grade.expectedSubjects,
                  );

                  const unmatchedSubjects = ocrResults.filter(
                    (item) => !item.matched,
                  );

                  const hasIssues =
                    verification.missingCount > 0 ||
                    verification.gradeMissingCount > 0 ||
                    unmatchedSubjects.length > 0;

                  const percentage =
                    verification.total > 0
                      ? (verification.matchedCount / verification.total) * 100
                      : 0;

                  return (
                    <div
                      key={grade.gradeLevel}
                      className="border rounded p-3 my-3"
                    >
                      <h5 className="mb-3">{grade.title} — OCR Verification</h5>

                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <strong>Subjects matched</strong>

                        <span className="badge bg-success-subtle text-success">
                          {verification.matchedCount} / {verification.total}
                        </span>
                      </div>

                      <div className="progress mb-3" style={{ height: "10px" }}>
                        <div
                          className="progress-bar bg-success"
                          role="progressbar"
                          style={{ width: `${percentage}%` }}
                          aria-valuenow={verification.matchedCount}
                          aria-valuemin="0"
                          aria-valuemax={verification.total}
                        />
                      </div>

                      {verification.rows.length === 0 ? (
                        <p className="text-muted">
                          No subjects are listed for this grade level in the
                          selected strand.
                        </p>
                      ) : (
                        verification.rows.map((subject) => (
                          <div
                            key={subject.id}
                            className="d-flex justify-content-between align-items-center border-bottom py-2 gap-2"
                          >
                            <div>
                              {subject.status === "matched" && (
                                <span className="text-success">
                                  <i className="bi bi-check-circle me-2" />
                                  {subject.name}
                                </span>
                              )}

                              {subject.status === "not-detected" && (
                                <span className="text-danger">
                                  <i className="bi bi-exclamation-circle me-2" />
                                  {subject.name}
                                </span>
                              )}

                              {subject.status === "grade-missing" && (
                                <span className="text-warning">
                                  <i className="bi bi-exclamation-circle me-2" />
                                  {subject.name}
                                </span>
                              )}
                            </div>

                            <div className="text-end">
                              {subject.status === "matched" && (
                                <small className="text-success">Matched</small>
                              )}

                              {subject.status === "not-detected" && (
                                <small className="text-danger">
                                  Not detected
                                </small>
                              )}

                              {subject.status === "grade-missing" && (
                                <small className="text-warning">
                                  Grade not detected
                                </small>
                              )}
                            </div>
                          </div>
                        ))
                      )}

                      {hasIssues ? (
                        <div className="border-top mt-3 pt-3">
                          <h6 className="text-warning-emphasis">
                            <i className="bi bi-exclamation-triangle me-2" />
                            Some subjects were not detected or matched.
                          </h6>

                          <p className="text-muted mb-2">
                            Please check that you selected the correct strand
                            and uploaded the corresponding report card. If your
                            selected strand is correct, check whether the
                            missing subjects are visible in your report card or
                            enter their grades manually.
                          </p>

                          {unmatchedSubjects.length > 0 && (
                            <div className="mt-2">
                              <small className="fw-semibold">
                                Unrecognized subjects detected:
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
                        </div>
                      ) : (
                        <p className="text-success fw-semibold mt-3 mb-0">
                          <i className="bi bi-check-circle me-2" />
                          All {grade.title} subjects were matched successfully!
                        </p>
                      )}
                    </div>
                  );
                })}

                <p className="text-muted mt-2">
                  Please review the populated grades and correct any errors
                  before submitting.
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

        <p className="text-muted small mt-3">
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

export default AcademicInformation;
