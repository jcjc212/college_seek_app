import { useState, useEffect } from "react";
import {
  Button,
  Modal,
  Card,
  Row,
  Col,
  Badge,
  ListGroup,
  Form,
} from "react-bootstrap";
import { Link } from "react-router-dom";
import { adminFetch } from "../../utils/api";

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

const formatDate = (isoString) => {
  if (!isoString) return "Date unavailable";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return date.toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

// Philippine academic calendar (June–May)
const getCurrentSchoolYear = (date = new Date()) => {
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  return month >= 6 ? `${year}-${year + 1}` : `${year - 1}-${year}`;
};

function ViewStudent({ student }) {
  const [show, setShow] = useState(false);
  const results = Array.isArray(student?.submissions)
    ? student.submissions
    : [];

  return (
    <>
      <Button
        variant="outline-primary"
        onClick={() => setShow(true)}
        className="table-btn"
        title="View student profile and results"
      >
        <i className="bi bi-eye-fill" />
      </Button>

      <Modal
        centered
        scrollable
        show={show}
        onHide={() => setShow(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title className="fs-6 fw-medium">
            Student Profile &amp; Results
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="d-flex flex-column gap-3 bg-light p-4">
          <Card className="border-primary-subtle">
            <Card.Body className="p-4">
              <div className="d-flex align-items-center gap-3 mb-4">
                <div
                  className="rounded-circle bg-light border border-primary-subtle d-flex align-items-center justify-content-center text-primary-emphasis"
                  style={{ width: 56, height: 56, fontSize: "1.75rem" }}
                >
                  <i className="bi bi-person-fill" />
                </div>
                <div>
                  <h4 className="mb-0 text-primary-emphasis">
                    {student.full_name || student.first_name || "Student"}
                  </h4>
                  <div className="text-muted small">{student.email}</div>
                </div>
              </div>

              <Row className="g-3">
                <Col xs={6} sm={4}>
                  <div className="text-muted small">First Name</div>
                  <div className="fw-semibold">{student.first_name || "—"}</div>
                </Col>
                <Col xs={6} sm={4}>
                  <div className="text-muted small">Strand</div>
                  <div className="fw-semibold">
                    {formatStrand(student.strand)}
                  </div>
                </Col>
                <Col xs={6} sm={4}>
                  <div className="text-muted small">Total Attempts</div>
                  <div className="fw-semibold">{results.length}</div>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          <Card className="border-primary-subtle">
            <Card.Header className="bg-white border-bottom border-primary-subtle py-3 px-4 d-flex justify-content-between align-items-center">
              <h5 className="mb-0 text-primary-emphasis">Assessment Results</h5>
              <Badge bg="light" text="dark" className="border">
                {results.length} {results.length === 1 ? "result" : "results"}
              </Badge>
            </Card.Header>

            <Card.Body className="p-0">
              {results.length === 0 ? (
                <div className="text-center py-5 px-4 text-muted small">
                  This student hasn&apos;t completed an assessment yet.
                </div>
              ) : (
                <ListGroup variant="flush">
                  {results.map((item, idx) => (
                    <ListGroup.Item
                      key={item.result_id}
                      className="px-4 py-3 d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2"
                    >
                      <div>
                        <div className="fw-semibold text-primary-emphasis d-flex align-items-center gap-2">
                          <span>{item.result_id}</span>
                          {idx === 0 && (
                            <Badge bg="secondary" className="fw-normal">
                              Latest
                            </Badge>
                          )}
                        </div>
                        <div className="small text-muted">
                          {item.strand ? `${formatStrand(item.strand)} • ` : ""}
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
                        to={`/admin/results/${item.result_id}`}
                        variant="outline-primary"
                        size="sm"
                        onClick={() => setShow(false)}
                      >
                        View Results
                      </Button>
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              )}
            </Card.Body>
          </Card>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="primary" onClick={() => setShow(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

function GraduateStudent({ student, onRefresh, onSuccess }) {
  const [show, setShow] = useState(false);
  const [schoolYear, setSchoolYear] = useState(getCurrentSchoolYear());
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (show) {
      setSchoolYear(student.lifecycle_school_year || getCurrentSchoolYear());
      setErrorMsg("");
      setSubmitting(false);
    }
  }, [show, student]);

  const handleClose = () => {
    if (submitting) return;
    setShow(false);
  };

  const handleGraduate = async () => {
    setSubmitting(true);
    setErrorMsg("");
    try {
      const response = await adminFetch(
        `/admin/students/${student.id}/graduate/`,
        {
          method: "POST",
          body: JSON.stringify({ school_year: schoolYear.trim() }),
        },
      );
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        const label = student.full_name || student.first_name || "Student";
        const msg = data.email_sent
          ? `Marked ${label} as graduated (S.Y. ${data.school_year}) and sent follow-up email.`
          : `Marked ${label} as graduated (S.Y. ${data.school_year}).`;
        if (onSuccess) onSuccess(msg);
        else onRefresh?.();
        setShow(false);
      } else {
        setErrorMsg(data.detail || "Could not mark student as graduated.");
      }
    } catch (error) {
      console.error("Failed to graduate student:", error);
      setErrorMsg("Could not reach the server.");
    } finally {
      setSubmitting(false);
    }
  };

  const studentName = student.full_name || student.first_name || "this student";

  return (
    <>
      <Button
        variant="outline-success"
        onClick={() => setShow(true)}
        className="table-btn"
        title="Mark student as graduated"
      >
        <i className="bi bi-mortarboard-fill" />
      </Button>

      <Modal
        centered
        scrollable
        show={show}
        onHide={handleClose}
        backdrop="static"
        keyboard={!submitting}
        size="md"
      >
        <Modal.Header closeButton={!submitting}>
          <Modal.Title className="fs-5 text-primary">
            Graduate Student
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="d-flex flex-column gap-3 px-4 px-md-5 py-3 fs-6">
          <span>
            Are you sure you want to set <strong>{studentName}</strong> as
            graduated? They will be hidden from active students and sent a
            follow-up email.
          </span>
          <Form.Group controlId={`grad-sy-${student.id}`} className="mb-0">
            <Form.Label className="fs-7 text-primary fw-semibold mb-1">
              School Year
            </Form.Label>
            <Form.Control
              type="text"
              size="sm"
              value={schoolYear}
              onChange={(e) => setSchoolYear(e.target.value)}
              placeholder="2026-2027"
              disabled={submitting}
            />
          </Form.Group>
          {errorMsg && <span className="text-danger fs-7">{errorMsg}</span>}
        </Modal.Body>

        <Modal.Footer>
          <Button
            variant="outline-primary"
            onClick={handleClose}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button
            variant="success"
            onClick={handleGraduate}
            disabled={submitting}
          >
            {submitting ? "Graduating..." : "Graduate"}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

function ArchiveStudent({ student, onRefresh, onSuccess }) {
  const [show, setShow] = useState(false);
  const [schoolYear, setSchoolYear] = useState(getCurrentSchoolYear());
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (show) {
      setSchoolYear(student.lifecycle_school_year || getCurrentSchoolYear());
      setErrorMsg("");
      setSubmitting(false);
    }
  }, [show, student]);

  const handleClose = () => {
    if (submitting) return;
    setShow(false);
  };

  const handleArchive = async () => {
    setSubmitting(true);
    setErrorMsg("");
    try {
      const response = await adminFetch(
        `/admin/students/${student.id}/archive/`,
        {
          method: "POST",
          body: JSON.stringify({ school_year: schoolYear.trim() }),
        },
      );
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        if (onSuccess) onSuccess("Student archived.");
        else onRefresh?.();
        setShow(false);
      } else {
        setErrorMsg(data.detail || "Could not archive this student.");
      }
    } catch (error) {
      console.error("Failed to archive student:", error);
      setErrorMsg("Could not reach the server.");
    } finally {
      setSubmitting(false);
    }
  };

  const studentName = student.full_name || student.first_name || "this student";

  return (
    <>
      <Button
        variant="outline-danger"
        onClick={() => setShow(true)}
        className="table-btn"
        title="Archive student"
      >
        <i className="bi bi-archive-fill" />
      </Button>

      <Modal
        centered
        scrollable
        show={show}
        onHide={handleClose}
        backdrop="static"
        keyboard={!submitting}
        size="md"
      >
        <Modal.Header closeButton={!submitting}>
          <Modal.Title className="fs-5 text-primary">
            Archive Student
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="d-flex flex-column gap-3 px-4 px-md-5 py-3 fs-6">
          <span>
            Are you sure you want to archive <strong>{studentName}</strong>? It
            will be hidden from active lists and can be restored later.
          </span>
          <Form.Group controlId={`arch-sy-${student.id}`} className="mb-0">
            <Form.Label className="fs-7 text-primary fw-semibold mb-1">
              School Year
            </Form.Label>
            <Form.Control
              type="text"
              size="sm"
              value={schoolYear}
              onChange={(e) => setSchoolYear(e.target.value)}
              placeholder="2026-2027"
              disabled={submitting}
            />
          </Form.Group>
          {errorMsg && <span className="text-danger fs-7">{errorMsg}</span>}
        </Modal.Body>

        <Modal.Footer>
          <Button
            variant="outline-primary"
            onClick={handleClose}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={handleArchive}
            disabled={submitting}
          >
            {submitting ? "Archiving..." : "Archive"}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

function RestoreStudent({ student, onRefresh, onSuccess }) {
  const [show, setShow] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleClose = () => {
    if (submitting) return;
    setShow(false);
  };

  const handleRestore = async () => {
    setSubmitting(true);
    setErrorMsg("");
    try {
      const response = await adminFetch(
        `/admin/students/${student.id}/restore/`,
        { method: "POST" },
      );
      if (response.ok) {
        if (onSuccess) onSuccess("Student restored.");
        else onRefresh?.();
        setShow(false);
      } else {
        setErrorMsg("Could not restore this student. Please try again.");
      }
    } catch (error) {
      console.error("Failed to restore student:", error);
      setErrorMsg("Could not reach the server.");
    } finally {
      setSubmitting(false);
    }
  };

  const studentName = student.full_name || student.first_name || "this student";

  return (
    <>
      <Button
        variant="outline-success"
        onClick={() => setShow(true)}
        className="table-btn"
        title="Restore student"
      >
        <i className="bi bi-arrow-counterclockwise" />
      </Button>

      <Modal
        centered
        scrollable
        show={show}
        onHide={handleClose}
        backdrop="static"
        keyboard={!submitting}
        size="md"
      >
        <Modal.Header closeButton={!submitting}>
          <Modal.Title className="fs-5 text-primary">
            Restore Student
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="d-flex flex-column gap-2 px-4 px-md-5 py-3 fs-6">
          <span>
            Restore <strong>{studentName}</strong> back to the active students
            list?
          </span>
          {errorMsg && <span className="text-danger fs-7">{errorMsg}</span>}
        </Modal.Body>

        <Modal.Footer>
          <Button
            variant="outline-primary"
            onClick={handleClose}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button
            variant="success"
            onClick={handleRestore}
            disabled={submitting}
          >
            {submitting ? "Restoring..." : "Restore"}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

function PermanentDeleteStudent({ student, onRefresh, onSuccess }) {
  const [show, setShow] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleClose = () => {
    if (submitting) return;
    setShow(false);
  };

  const handlePermanentDelete = async () => {
    setSubmitting(true);
    setErrorMsg("");
    try {
      const response = await adminFetch(`/admin/students/${student.id}/`, {
        method: "DELETE",
      });
      if (response.ok) {
        if (onSuccess) onSuccess("Student permanently deleted.");
        else onRefresh?.();
        setShow(false);
      } else {
        setErrorMsg("Could not delete this student. Please try again.");
      }
    } catch (error) {
      console.error("Failed to permanently delete student:", error);
      setErrorMsg("Could not reach the server.");
    } finally {
      setSubmitting(false);
    }
  };

  const studentName = student.full_name || student.first_name || "this student";

  return (
    <>
      <Button
        variant="outline-danger"
        onClick={() => setShow(true)}
        className="table-btn"
        title="Delete permanently"
      >
        <i className="bi bi-trash-fill" />
      </Button>

      <Modal
        centered
        scrollable
        show={show}
        onHide={handleClose}
        backdrop="static"
        keyboard={!submitting}
        size="md"
      >
        <Modal.Header closeButton={!submitting}>
          <Modal.Title className="fs-5 text-danger">
            Delete Permanently
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="d-flex flex-column gap-2 px-4 px-md-5 py-3 fs-6">
          <span>
            Permanently delete <strong>{studentName}</strong>? This cannot be
            undone.
          </span>
          {errorMsg && <span className="text-danger fs-7">{errorMsg}</span>}
        </Modal.Body>

        <Modal.Footer>
          <Button
            variant="outline-primary"
            onClick={handleClose}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={handlePermanentDelete}
            disabled={submitting}
          >
            {submitting ? "Deleting..." : "Delete Permanently"}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export {
  ViewStudent,
  GraduateStudent,
  ArchiveStudent,
  RestoreStudent,
  PermanentDeleteStudent,
};
