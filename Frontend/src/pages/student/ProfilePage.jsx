import { useEffect, useRef, useState } from "react";
import {
  Container,
  Card,
  Row,
  Col,
  Button,
  Spinner,
  Badge,
  ListGroup,
  Form,
  Alert,
} from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { useAuth, authHeaders } from "../../components/student/authContext";

const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;
const OTHER_VALUE = "__other__";

const GENDER_LABELS = {
  male: "Male",
  female: "Female",
  prefer_not_to_say: "Prefer not to say",
};

const STATUS_META = {
  alumni: { label: "Alumni", bg: "success" },
  student: { label: "Student", bg: "primary" },
};

const STRAND_ACRONYMS = [
  "STEM",
  "ABM",
  "HUMSS",
  "ICT",
  "HE",
  "IA",
  "GAS",
  "TVL",
];

const formatStrand = (raw) => {
  const value = String(raw || "").trim();
  if (!value) return "—";

  const upper = value.toUpperCase();
  const match = STRAND_ACRONYMS.find(
    (code) =>
      upper === code ||
      upper.startsWith(`${code} `) ||
      upper.startsWith(`${code}-`) ||
      upper.startsWith(`${code}–`) ||
      upper.includes(`(${code})`),
  );
  if (match) return match;

  const [prefix] = value.split(/\s*[-–:]\s*/);
  return prefix.trim() || value;
};

function formatDate(isoString) {
  if (!isoString) return "Date unavailable";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return date.toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function ProfilePage() {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [results, setResults] = useState([]);
  const [loadingResults, setLoadingResults] = useState(true);
  const [error, setError] = useState("");

  // Alumni enrolled program state
  const [programs, setPrograms] = useState([]);
  const [loadingPrograms, setLoadingPrograms] = useState(false);
  const [selectedProgramId, setSelectedProgramId] = useState(
    user?.enrolled_program_id
      ? String(user.enrolled_program_id)
      : user?.enrolled_program_other
        ? OTHER_VALUE
        : "",
  );
  const [otherProgram, setOtherProgram] = useState(
    user?.enrolled_program_other || "",
  );
  const [savedProgramLabel, setSavedProgramLabel] = useState(
    user?.enrolled_program_name || user?.enrolled_program_other || "",
  );
  const [savingProgram, setSavingProgram] = useState(false);
  const [programMsg, setProgramMsg] = useState({ type: "", text: "" });

  const programCardRef = useRef(null);

  const statusKey = (user?.status || "student").toLowerCase();
  const isAlumni = statusKey === "alumni";
  const statusInfo = STATUS_META[statusKey] || STATUS_META.student;
  const isOtherSelected = selectedProgramId === OTHER_VALUE;
  const needsProgramUpdate =
    isAlumni && !user?.enrolled_program_name && !user?.enrolled_program_other;

  useEffect(() => {
    setSelectedProgramId(
      user?.enrolled_program_id
        ? String(user.enrolled_program_id)
        : user?.enrolled_program_other
          ? OTHER_VALUE
          : "",
    );
    setOtherProgram(user?.enrolled_program_other || "");
    setSavedProgramLabel(
      user?.enrolled_program_name || user?.enrolled_program_other || "",
    );
  }, [
    user?.enrolled_program_id,
    user?.enrolled_program_name,
    user?.enrolled_program_other,
  ]);

  useEffect(() => {
    let active = true;

    const loadResults = async () => {
      setLoadingResults(true);
      setError("");
      try {
        const res = await fetch(`${BASEURL}/auth/my-results/`, {
          headers: authHeaders(),
        });
        if (!res.ok) throw new Error("Could not load your assessment history.");
        const data = await res.json();
        if (active) setResults(Array.isArray(data) ? data : []);
      } catch (err) {
        if (active) {
          setError(
            err instanceof TypeError
              ? "Could not reach the server. Please try again."
              : err.message,
          );
        }
      } finally {
        if (active) setLoadingResults(false);
      }
    };

    loadResults();
    return () => {
      active = false;
    };
  }, []);

  // Load active programs & current saved enrollment for alumni
  useEffect(() => {
    if (!isAlumni) return;
    let active = true;

    const loadAlumniData = async () => {
      setLoadingPrograms(true);
      try {
        const [progRes, enrolledRes] = await Promise.all([
          fetch(`${BASEURL}/programs/`, { headers: authHeaders() }),
          fetch(`${BASEURL}/auth/enrolled-program/`, {
            headers: authHeaders(),
          }),
        ]);

        if (progRes.ok) {
          const progData = await progRes.json();
          const list = Array.isArray(progData)
            ? progData
            : Array.isArray(progData.results)
              ? progData.results
              : [];
          if (active) setPrograms(list);
        }

        if (enrolledRes.ok) {
          const enrolledData = await enrolledRes.json();
          if (active) {
            if (enrolledData.enrolled_program_id) {
              setSelectedProgramId(String(enrolledData.enrolled_program_id));
              setOtherProgram("");
              setSavedProgramLabel(enrolledData.enrolled_program_name || "");
            } else if (enrolledData.enrolled_program_other) {
              setSelectedProgramId(OTHER_VALUE);
              setOtherProgram(enrolledData.enrolled_program_other);
              setSavedProgramLabel(enrolledData.enrolled_program_other);
            }
          }
        }
      } catch (err) {
        console.error("Failed to load alumni program data:", err);
      } finally {
        if (active) setLoadingPrograms(false);
      }
    };

    loadAlumniData();
    return () => {
      active = false;
    };
  }, [isAlumni]);

  const handleSaveProgram = async (e) => {
    e.preventDefault();

    if (!selectedProgramId) {
      setProgramMsg({
        type: "danger",
        text: "Please select the college program you enrolled in.",
      });
      return;
    }

    if (isOtherSelected && !otherProgram.trim()) {
      setProgramMsg({
        type: "danger",
        text: "Please enter your enrolled college program.",
      });
      return;
    }

    setSavingProgram(true);
    setProgramMsg({ type: "", text: "" });
    try {
      const payload = isOtherSelected
        ? {
            enrolled_program: null,
            enrolled_program_id: null,
            enrolled_program_other: otherProgram.trim(),
          }
        : {
            enrolled_program: Number(selectedProgramId),
            enrolled_program_id: Number(selectedProgramId),
            enrolled_program_other: "",
          };

      const res = await fetch(`${BASEURL}/auth/enrolled-program/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders(),
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data.detail || data.error || "Could not save your enrolled program.",
        );
      }
      const label =
        data.enrolled_program_name || data.enrolled_program_other || "";
      setSavedProgramLabel(label);
      setProgramMsg({
        type: "success",
        text: `Saved: ${label || "Your enrolled program"}. Thank you!`,
      });
      if (typeof refreshUser === "function") {
        await refreshUser();
      }
    } catch (err) {
      setProgramMsg({
        type: "danger",
        text:
          err instanceof TypeError
            ? "Could not reach the server. Please try again."
            : err.message,
      });
    } finally {
      setSavingProgram(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/auth/login", { replace: true });
  };

  return (
    <Container className="py-5 px-4 px-md-0" style={{ maxWidth: 820 }}>
      {/* Account Summary Card */}
      <Card className="border-primary-subtle mb-4">
        <Card.Body className="p-4">
          <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4">
            <div className="d-flex align-items-center gap-3">
              <div
                className="rounded-circle bg-light border border-primary-subtle d-flex align-items-center justify-content-center text-primary-emphasis"
                style={{ width: 56, height: 56, fontSize: "1.75rem" }}
              >
                <i className="bi bi-person-fill" />
              </div>
              <div>
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <h4 className="mb-0 text-primary-emphasis">
                    {user?.first_name || "Student"}
                  </h4>
                  <Badge bg={statusInfo.bg} className="fw-normal">
                    {statusInfo.label}
                  </Badge>
                </div>
                <div className="text-muted small">{user?.email}</div>
              </div>
            </div>

            <div className="d-flex gap-2">
              <Button
                as={Link}
                to="/seek-my-college"
                variant="brand"
                size="sm"
                className="text-white fw-semibold"
              >
                <i className="bi bi-compass me-1" />
                New Assessment
              </Button>
              <Button variant="outline-danger" size="sm" onClick={handleLogout}>
                <i className="bi bi-box-arrow-right me-1" />
                Log out
              </Button>
            </div>
          </div>

          <Row className="g-3">
            <Col xs={6} sm={3}>
              <div className="text-muted small">First Name</div>
              <div className="fw-semibold">{user?.first_name || "—"}</div>
            </Col>
            <Col xs={6} sm={3}>
              <div className="text-muted small">Status</div>
              <div className="fw-semibold">{statusInfo.label}</div>
            </Col>
            <Col xs={6} sm={3}>
              <div className="text-muted small">Gender</div>
              <div className="fw-semibold">
                {GENDER_LABELS[user?.gender] || "—"}
              </div>
            </Col>
            <Col xs={6} sm={3}>
              <div className="text-muted small">Age</div>
              <div className="fw-semibold">{user?.age ?? "—"}</div>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Graduation reminder */}
      {needsProgramUpdate && (
        <Alert
          variant="warning"
          className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 mb-4"
        >
          <div>
            <i className="bi bi-mortarboard-fill me-2" />
            <strong>Congratulations on graduating!</strong> Please update the
            college program you enrolled in.
          </div>
          <Button
            size="sm"
            variant="warning"
            className="text-nowrap fw-semibold"
            onClick={() =>
              programCardRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "center",
              })
            }
          >
            Update now
          </Button>
        </Alert>
      )}

      {/* Alumni Enrolled Program Card */}
      {isAlumni && (
        <Card ref={programCardRef} className="border-success-subtle mb-4">
          <Card.Header className="bg-white border-bottom border-success-subtle py-3 px-4 d-flex justify-content-between align-items-center">
            <h5 className="mb-0 text-primary-emphasis">
              Enrolled College Program
            </h5>
            {user?.lifecycle_school_year && (
              <Badge bg="light" text="dark" className="border fw-normal">
                S.Y. {user.lifecycle_school_year}
              </Badge>
            )}
          </Card.Header>
          <Card.Body className="p-4">
            <p className="text-muted small mb-3">
              Congratulations on graduating! Select the college program you
              enrolled in to help improve future recommendations.
            </p>
            {savedProgramLabel && (
              <div className="small mb-3">
                Current recorded program:{" "}
                <strong className="text-success">{savedProgramLabel}</strong>
              </div>
            )}
            {programMsg.text && (
              <Alert
                variant={programMsg.type}
                className="py-2 small"
                dismissible
                onClose={() => setProgramMsg({ type: "", text: "" })}
              >
                {programMsg.text}
              </Alert>
            )}
            <Form
              onSubmit={handleSaveProgram}
              className="d-flex flex-column gap-2"
            >
              <div className="d-flex flex-column flex-sm-row gap-2 align-items-sm-center">
                <Form.Select
                  value={selectedProgramId}
                  onChange={(e) => {
                    setSelectedProgramId(e.target.value);
                    if (e.target.value !== OTHER_VALUE) {
                      setOtherProgram("");
                    }
                  }}
                  disabled={savingProgram || loadingPrograms}
                >
                  <option value="">
                    {loadingPrograms
                      ? "Loading programs..."
                      : "Select your enrolled program"}
                  </option>
                  {programs.map((p) => (
                    <option key={p.id} value={String(p.id)}>
                      {p.name}
                    </option>
                  ))}
                  <option value={OTHER_VALUE}>Other (not listed)</option>
                </Form.Select>
                <Button
                  type="submit"
                  variant="success"
                  className="text-nowrap"
                  disabled={
                    savingProgram ||
                    loadingPrograms ||
                    !selectedProgramId ||
                    (isOtherSelected && !otherProgram.trim())
                  }
                >
                  {savingProgram ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-1" />
                      Saving...
                    </>
                  ) : savedProgramLabel ? (
                    "Update Program"
                  ) : (
                    "Save Program"
                  )}
                </Button>
              </div>

              {isOtherSelected && (
                <Form.Control
                  type="text"
                  placeholder="Enter your enrolled college program"
                  value={otherProgram}
                  onChange={(e) => setOtherProgram(e.target.value)}
                  disabled={savingProgram}
                  maxLength={150}
                />
              )}
            </Form>
          </Card.Body>
        </Card>
      )}

      {/* Saved Results History */}
      <Card className="border-primary-subtle">
        <Card.Header className="bg-white border-bottom border-primary-subtle py-3 px-4 d-flex justify-content-between align-items-center">
          <h5 className="mb-0 text-primary-emphasis">My Assessment Results</h5>
          <Badge bg="light" text="dark" className="border">
            {results.length} {results.length === 1 ? "result" : "results"}
          </Badge>
        </Card.Header>

        <Card.Body className="p-0">
          {loadingResults ? (
            <div className="text-center py-5">
              <Spinner animation="border" size="sm" className="me-2" />
              <span className="text-muted small">Loading your results...</span>
            </div>
          ) : error ? (
            <div
              className="alert alert-danger m-4 mb-4 py-2 small"
              role="alert"
            >
              {error}
            </div>
          ) : results.length === 0 ? (
            <div className="text-center py-5 px-4">
              <i className="bi bi-journal-text text-muted fs-1 d-block mb-2" />
              <p className="text-muted mb-3">
                You haven&apos;t completed an assessment yet.
              </p>
              <Button
                as={Link}
                to="/seek-my-college"
                variant="brand"
                className="text-white fw-semibold"
              >
                Take your first assessment
              </Button>
            </div>
          ) : (
            <ListGroup variant="flush">
              {results.map((item) => (
                <ListGroup.Item
                  key={item.result_id}
                  className="px-4 py-3 d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2"
                >
                  <div>
                    <div className="fw-semibold text-primary-emphasis">
                      {item.result_id}
                    </div>
                    <div className="small text-muted">
                      {item.strand ? `${formatStrand(item.strand)} • ` : ""}
                      {item.top_trait
                        ? `Top Interest: ${item.top_trait} • `
                        : ""}
                      {formatDate(item.created_at)}
                    </div>
                    {Array.isArray(item.top_programs) &&
                      item.top_programs.length > 0 && (
                        <div className="small text-muted mt-1">
                          Top Matches: {item.top_programs.join(", ")}
                        </div>
                      )}
                  </div>

                  <Button
                    as={Link}
                    to={`/results/${item.result_id}`}
                    variant="outline-primary"
                    size="sm"
                  >
                    View Results
                  </Button>
                </ListGroup.Item>
              ))}
            </ListGroup>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
}

export default ProfilePage;