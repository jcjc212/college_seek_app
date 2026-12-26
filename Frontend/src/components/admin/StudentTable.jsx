import { useState, useEffect, useMemo } from "react";
import { Table, Card, Row, Col, Form, Button, Modal } from "react-bootstrap";
import "../../admin.css";
import { adminFetch } from "../../utils/api";
import {
  ViewStudent,
  GraduateStudent,
  ArchiveStudent,
  RestoreStudent,
  PermanentDeleteStudent,
} from "./StudentBtn";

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

const formatEnrolledProgram = (student) => {
  const catalogProgram = String(student?.enrolled_program_name || "").trim();
  if (catalogProgram) return catalogProgram;

  const otherProgram = String(student?.enrolled_program_other || "").trim();
  if (otherProgram) return otherProgram;

  return "Not yet recorded";
};

// Philippine academic calendar (June–May)
const getCurrentSchoolYear = (date = new Date()) => {
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  return month >= 6 ? `${year}-${year + 1}` : `${year - 1}-${year}`;
};

const BULK_META = {
  graduate: {
    title: "Graduate Selected Students",
    verb: "graduate",
    submittingLabel: "Graduating...",
    buttonLabel: "Graduate",
    variant: "success",
    titleClass: "text-primary",
    needsSchoolYear: true,
    endpoint: (id) => `/admin/students/${id}/graduate/`,
    method: "POST",
    description:
      "They will be moved to graduated/alumni, hidden from active students, and queued for a follow-up email if not already sent.",
  },
  archive: {
    title: "Archive Selected Students",
    verb: "archive",
    submittingLabel: "Archiving...",
    buttonLabel: "Archive",
    variant: "danger",
    titleClass: "text-primary",
    needsSchoolYear: true,
    endpoint: (id) => `/admin/students/${id}/archive/`,
    method: "POST",
    description:
      "They will be hidden from active lists and can be restored later.",
  },
  restore: {
    title: "Restore Selected Students",
    verb: "restore",
    submittingLabel: "Restoring...",
    buttonLabel: "Restore",
    variant: "success",
    titleClass: "text-primary",
    needsSchoolYear: false,
    endpoint: (id) => `/admin/students/${id}/restore/`,
    method: "POST",
    description: "They will be restored back to the active students list.",
  },
  delete: {
    title: "Delete Selected Students Permanently",
    verb: "permanently delete",
    submittingLabel: "Deleting...",
    buttonLabel: "Delete Permanently",
    variant: "danger",
    titleClass: "text-danger",
    needsSchoolYear: false,
    endpoint: (id) => `/admin/students/${id}/`,
    method: "DELETE",
    description: "This cannot be undone.",
  },
};

function StudentTable({
  students = [],
  viewMode = "active",
  onRefresh,
  onActionSuccess,
}) {
  const isAlumniView = viewMode === "alumni";
  const isArchivedView = viewMode === "archived";
  const colSpanCount = isAlumniView ? 7 : 6;

  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkAction, setBulkAction] = useState(null); // "graduate" | "archive" | "restore" | "delete" | null
  const [schoolYear, setSchoolYear] = useState(getCurrentSchoolYear());
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Prune selections that are no longer on the current page/tab
  useEffect(() => {
    const visibleIds = new Set(students.map((s) => s.id));
    setSelectedIds((prev) => prev.filter((id) => visibleIds.has(id)));
  }, [students, viewMode]);

  const allSelected =
    students.length > 0 && students.every((s) => selectedIds.includes(s.id));
  const someSelected = selectedIds.length > 0 && !allSelected;

  const selectedStudents = useMemo(
    () => students.filter((s) => selectedIds.includes(s.id)),
    [students, selectedIds],
  );

  const toggleOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(students.map((s) => s.id));
    }
  };

  const openBulkModal = (action) => {
    if (selectedIds.length === 0) return;
    setErrorMsg("");
    setSchoolYear(getCurrentSchoolYear());
    setBulkAction(action);
  };

  const closeBulkModal = () => {
    if (submitting) return;
    setBulkAction(null);
    setErrorMsg("");
  };

  const handleBulkConfirm = async () => {
    if (!bulkAction || selectedIds.length === 0 || submitting) return;
    const meta = BULK_META[bulkAction];

    setSubmitting(true);
    setErrorMsg("");

    let succeeded = 0;
    let emailsQueued = 0;
    const failedNames = [];

    for (const student of selectedStudents) {
      try {
        const options = { method: meta.method };
        if (meta.needsSchoolYear) {
          options.headers = { "Content-Type": "application/json" };
          options.body = JSON.stringify({ school_year: schoolYear.trim() });
        }
        const res = await adminFetch(meta.endpoint(student.id), options);
        if (res.ok) {
          succeeded += 1;
          if (bulkAction === "graduate") {
            const data = await res.json().catch(() => null);
            if (data?.graduation_email_queued) {
              emailsQueued += 1;
            }
          }
        } else {
          failedNames.push(
            student.full_name || student.first_name || `#${student.id}`,
          );
        }
      } catch {
        failedNames.push(
          student.full_name || student.first_name || `#${student.id}`,
        );
      }
    }

    setSubmitting(false);

    if (failedNames.length > 0) {
      setErrorMsg(
        `Completed ${succeeded} of ${selectedStudents.length}. Failed: ${failedNames.join(", ")}.`,
      );
      setSelectedIds(
        selectedStudents
          .filter((s) =>
            failedNames.includes(s.full_name || s.first_name || `#${s.id}`),
          )
          .map((s) => s.id),
      );
      onRefresh?.();
      return;
    }

    setBulkAction(null);
    setSelectedIds([]);

    const summaryMessage =
      bulkAction === "graduate"
        ? `${meta.buttonLabel} completed for ${succeeded} ${succeeded === 1 ? "student" : "students"} (${emailsQueued} follow-up ${emailsQueued === 1 ? "email" : "emails"} queued).`
        : `${meta.buttonLabel} completed for ${succeeded} ${succeeded === 1 ? "student" : "students"}.`;

    onActionSuccess?.(summaryMessage);
  };

  const renderActions = (student, spacing = " ") => (
    <>
      <ViewStudent student={student} />
      {isArchivedView ? (
        <>
          {spacing}
          <RestoreStudent
            student={student}
            onRefresh={onRefresh}
            onSuccess={onActionSuccess}
          />
          {spacing}
          <PermanentDeleteStudent
            student={student}
            onRefresh={onRefresh}
            onSuccess={onActionSuccess}
          />
        </>
      ) : isAlumniView ? (
        <>
          {spacing}
          <RestoreStudent
            student={student}
            onRefresh={onRefresh}
            onSuccess={onActionSuccess}
          />
        </>
      ) : (
        <>
          {spacing}
          <GraduateStudent
            student={student}
            onRefresh={onRefresh}
            onSuccess={onActionSuccess}
          />
          {spacing}
          <ArchiveStudent
            student={student}
            onRefresh={onRefresh}
            onSuccess={onActionSuccess}
          />
        </>
      )}
    </>
  );

  const activeMeta = bulkAction ? BULK_META[bulkAction] : null;

  return (
    <>
      {/* Bulk Action Toolbar */}
      {selectedIds.length > 0 && (
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 border border-primary-subtle rounded px-3 py-2 bg-primary-subtle mt-3">
          <div className="d-flex align-items-center gap-2 fs-7 fw-semibold text-primary">
            <span>{selectedIds.length} selected</span>
            <Button
              variant="link"
              size="sm"
              className="p-0 text-decoration-none fs-7"
              onClick={() => setSelectedIds([])}
            >
              Clear
            </Button>
          </div>

          <div className="d-flex flex-wrap gap-2">
            {!isArchivedView && !isAlumniView && (
              <>
                <Button
                  size="sm"
                  variant="success"
                  onClick={() => openBulkModal("graduate")}
                >
                  <i className="bi bi-mortarboard-fill me-1" />
                  Graduate
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => openBulkModal("archive")}
                >
                  <i className="bi bi-archive-fill me-1" />
                  Archive
                </Button>
              </>
            )}

            {isAlumniView && (
              <Button
                size="sm"
                variant="success"
                onClick={() => openBulkModal("restore")}
              >
                <i className="bi bi-arrow-counterclockwise me-1" />
                Restore
              </Button>
            )}

            {isArchivedView && (
              <>
                <Button
                  size="sm"
                  variant="success"
                  onClick={() => openBulkModal("restore")}
                >
                  <i className="bi bi-arrow-counterclockwise me-1" />
                  Restore
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => openBulkModal("delete")}
                >
                  <i className="bi bi-trash-fill me-1" />
                  Delete Permanently
                </Button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Desktop Table */}
      <div className="rounded overflow-hidden border border-primary-subtle mt-3 d-none d-lg-block">
        <Table className="mb-0 align-middle">
          <thead>
            <tr className="fs-7">
              <th
                className="bg-primary-subtle admin-heading text-center"
                style={{ width: "44px" }}
              >
                <Form.Check
                  type="checkbox"
                  aria-label="Select all students"
                  checked={allSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = someSelected;
                  }}
                  onChange={toggleAll}
                  disabled={students.length === 0}
                />
              </th>
              <th className="bg-primary-subtle admin-heading text-start ps-3">
                Name
              </th>
              <th className="bg-primary-subtle admin-heading text-start">
                Email
              </th>
              <th className="bg-primary-subtle admin-heading text-center">
                Strand
              </th>
              <th className="bg-primary-subtle admin-heading text-start ps-4">
                Top Recommendation
              </th>
              {isAlumniView && (
                <th className="bg-primary-subtle admin-heading text-start ps-3">
                  Program Enrolled
                </th>
              )}
              <th className="bg-primary-subtle admin-heading text-center">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr>
                <td
                  colSpan={colSpanCount}
                  className="text-center text-muted py-4 fs-7"
                >
                  No results
                </td>
              </tr>
            ) : (
              students.map((student) => {
                const checked = selectedIds.includes(student.id);
                const enrolledLabel = formatEnrolledProgram(student);
                const hasEnrolledProgram = Boolean(
                  String(student?.enrolled_program_name || "").trim() ||
                    String(student?.enrolled_program_other || "").trim(),
                );
                return (
                  <tr
                    key={student.id}
                    className={checked ? "table-active" : undefined}
                  >
                    <td className="text-center">
                      <Form.Check
                        type="checkbox"
                        aria-label={`Select ${student.full_name || student.first_name || "student"}`}
                        checked={checked}
                        onChange={() => toggleOne(student.id)}
                      />
                    </td>
                    <td
                      className="text-start ps-3 fs-7 fw-semibold"
                      style={{ width: isAlumniView ? "18%" : "22%" }}
                    >
                      {student.full_name || student.first_name || "Student"}
                    </td>
                    <td className="text-start fs-7 text-break">
                      {student.email || "—"}
                    </td>
                    <td className="text-center fs-7">
                      {formatStrand(student.strand)}
                    </td>
                    <td className="text-start fs-7 ps-4">
                      {student.top_recommendation ?? "No recommendation"}
                    </td>
                    {isAlumniView && (
                      <td
                        className={`text-start fs-7 ps-3 ${
                          hasEnrolledProgram ? "fw-semibold text-success" : "text-muted"
                        }`}
                      >
                        {enrolledLabel}
                      </td>
                    )}
                    <td className="text-center">
                      {renderActions(student, " ")}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </Table>
      </div>

      {/* Mobile Cards */}
      <div className="d-lg-none d-flex flex-column gap-3 mt-3">
        {students.length === 0 ? (
          <Card className="border">
            <Card.Body className="p-4 text-center text-muted fs-7">
              No results
            </Card.Body>
          </Card>
        ) : (
          students.map((student) => {
            const checked = selectedIds.includes(student.id);
            const enrolledLabel = formatEnrolledProgram(student);
            const hasEnrolledProgram = Boolean(
              String(student?.enrolled_program_name || "").trim() ||
                String(student?.enrolled_program_other || "").trim(),
            );
            return (
              <Card
                key={student.id}
                className={checked ? "border-primary" : "border"}
              >
                <Card.Body className="p-3">
                  <div className="d-flex justify-content-between align-items-start text-start gap-2">
                    <div>
                      <h6 className="fw-bold text-primary mb-0">
                        {student.full_name || student.first_name || "Student"}
                      </h6>
                      <span className="fs-7">
                        {formatStrand(student.strand)}
                      </span>
                    </div>
                    <Form.Check
                      type="checkbox"
                      aria-label={`Select ${student.full_name || student.first_name || "student"}`}
                      checked={checked}
                      onChange={() => toggleOne(student.id)}
                    />
                  </div>
                  <hr className="my-3 divider-light" />
                  <Row>
                    <Col xs={4} className="fw-semibold fs-7 text-start">
                      Email
                    </Col>
                    <Col xs={8} className="text-end fs-7 text-break">
                      {student.email || "—"}
                    </Col>
                  </Row>
                  <Row className="mt-2">
                    <Col xs={5} className="fw-semibold fs-7 text-start">
                      Top Recommendation
                    </Col>
                    <Col xs={7} className="text-end fs-7">
                      {student.top_recommendation ?? "No recommendation"}
                    </Col>
                  </Row>
                  {isAlumniView && (
                    <Row className="mt-2">
                      <Col xs={5} className="fw-semibold fs-7 text-start">
                        Program Enrolled
                      </Col>
                      <Col
                        xs={7}
                        className={`text-end fs-7 ${
                          hasEnrolledProgram ? "fw-semibold text-success" : "text-muted"
                        }`}
                      >
                        {enrolledLabel}
                      </Col>
                    </Row>
                  )}
                  <hr className="my-3 divider-light" />
                  <div className="d-flex justify-content-end gap-1">
                    {renderActions(student, null)}
                  </div>
                </Card.Body>
              </Card>
            );
          })
        )}
      </div>

      {/* Bulk Confirmation Modal */}
      <Modal
        centered
        scrollable
        show={Boolean(activeMeta)}
        onHide={closeBulkModal}
        backdrop="static"
        keyboard={!submitting}
        size="md"
      >
        {activeMeta && (
          <>
            <Modal.Header closeButton={!submitting}>
              <Modal.Title className={`fs-5 ${activeMeta.titleClass}`}>
                {activeMeta.title}
              </Modal.Title>
            </Modal.Header>

            <Modal.Body className="d-flex flex-column gap-3 px-4 px-md-5 py-3 fs-6">
              <span>
                Are you sure you want to {activeMeta.verb}{" "}
                <strong>{selectedStudents.length}</strong> selected{" "}
                {selectedStudents.length === 1 ? "student" : "students"}?{" "}
                {activeMeta.description}
              </span>

              {activeMeta.needsSchoolYear && (
                <Form.Group
                  controlId="bulkLifecycleSchoolYear"
                  className="mb-0"
                >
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
              )}

              {errorMsg && <span className="text-danger fs-7">{errorMsg}</span>}
            </Modal.Body>

            <Modal.Footer>
              <Button
                variant="outline-primary"
                onClick={closeBulkModal}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                variant={activeMeta.variant}
                onClick={handleBulkConfirm}
                disabled={submitting}
              >
                {submitting
                  ? activeMeta.submittingLabel
                  : activeMeta.buttonLabel}
              </Button>
            </Modal.Footer>
          </>
        )}
      </Modal>
    </>
  );
}

export default StudentTable;