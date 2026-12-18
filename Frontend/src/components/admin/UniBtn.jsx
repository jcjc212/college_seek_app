import { useState, useMemo } from "react";
import {
  Button,
  Modal,
  Container,
  Row,
  Col,
  Form,
  Badge,
} from "react-bootstrap";
import SearchBar from "../common/SearchBar";
import { adminFetch } from "../../utils/api";
import CancelModal from "../../components/admin/CancelModal";
const toUrl = (raw) => {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
};
function ViewUni({ university }) {
  const [show, setShow] = useState(false);
  const handleShow = () => setShow(true);
  const handleClose = () => setShow(false);
  const [search, setSearch] = useState("");

  const filteredPrograms = (university.programs || []).filter((name) =>
    name.toLowerCase().includes(search.toLowerCase()),
  );

  const phones = (university.phone || "")
    .split(/\r?\n|[,;]+/)
    .map((item) => item.trim())
    .filter(Boolean);

  const emails = (university.email || "")
    .split(/\r?\n|[,;]+/)
    .map((item) => item.trim())
    .filter(Boolean);

  const admissionItems = (university.admission_requirements || "")
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

  return (
    <>
      <Button
        variant="outline-primary"
        onClick={handleShow}
        className="table-btn"
      >
        <i className="bi bi-eye-fill"></i>
      </Button>

      <Modal centered scrollable show={show} onHide={handleClose} size="lg">
        <Modal.Header closeButton>
          <Modal.Title className="fs-5 text-primary">
            University Details
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="d-flex flex-column gap-3 px-3 px-md-5 py-3 fs-7">
          <div className="d-flex flex-column gap-1">
            <div className="d-flex justify-content-between align-items-start gap-2">
              <h5 className="fw-semibold text-primary m-0">
                {university.name}
              </h5>
              <div className="d-flex align-items-center gap-1 flex-shrink-0">
                {university.facebook?.trim() && (
                  <Button
                    href={toUrl(university.facebook)}
                    className="fs-4 icon-btn border-0 d-inline-flex align-items-center justify-content-center"
                    variant="icon-transparent"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit ${university.name} Facebook page`}
                  >
                    <i className="bi bi-facebook"></i>
                  </Button>
                )}

                {university.website?.trim() && (
                  <>
                    <Button
                      href={toUrl(university.website)}
                      className="rounded-pill d-none d-md-inline-flex align-items-center justify-content-center fs-8 px-3 py-2 lh-1"
                      size="sm"
                      variant="outline-primary"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Visit Website
                    </Button>
                    <Button
                      href={toUrl(university.website)}
                      className="fs-5 icon-btn rounded-circle border-0 d-inline-flex d-md-none align-items-center justify-content-center"
                      variant="outline-primary"
                      size="sm"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit ${university.name} website`}
                    >
                      <i className="bi bi-globe"></i>
                    </Button>
                  </>
                )}
              </div>
            </div>
            <div className="d-flex gap-2 align-items-start">
              <i className="bi bi-geo-alt text-primary mt-1"></i>
              <span className="fs-8 text-muted">
                {university.address}, {university.barangay}, {university.city},{" "}
                {university.province}
              </span>
            </div>
          </div>

          <hr className="my-1 divider-light" />

          <div className="p-1 rounded d-flex flex-column gap-3">
            <Row>
              <Col xs={12} className="d-flex flex-column gap-1">
                <span className="fw-semibold fs-8 text-primary">Type</span>
                <span>{university.type || "Not specified"}</span>
              </Col>
            </Row>

            <hr className="my-0 divider-light" />

            <Row>
              <Col xs={12} className="d-flex flex-column gap-1">
                <span className="fw-semibold fs-8 text-primary">Phone</span>
                {phones.length > 0 ? (
                  <div className="d-flex flex-column gap-1">
                    {phones.map((phone, idx) => (
                      <span key={`${phone}-${idx}`}>{phone}</span>
                    ))}
                  </div>
                ) : (
                  <span>Not specified</span>
                )}
              </Col>
            </Row>

            <hr className="my-0 divider-light" />

            <Row>
              <Col xs={12} className="d-flex flex-column gap-1">
                <span className="fw-semibold fs-8 text-primary">Email</span>
                {emails.length > 0 ? (
                  <div className="d-flex flex-column gap-1">
                    {emails.map((email, idx) => (
                      <span key={`${email}-${idx}`} className="text-break">
                        {email}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span>Not specified</span>
                )}
              </Col>
            </Row>

            <hr className="my-0 divider-light" />

            <Row>
              <Col xs={12} className="d-flex flex-column gap-1">
                <span className="fw-semibold fs-8 text-primary">
                  Admission Details
                </span>
                {admissionItems.length > 0 ? (
                  <div className="d-flex flex-column gap-1">
                    {admissionItems.map((reqs) => (
                      <span key={reqs} className="text-break">
                        {reqs}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span>Not specified</span>
                )}
              </Col>
            </Row>
          </div>

          <hr className="my-1 divider-light" />

          <Row>
            <Col>
              <div className="d-flex flex-md-row flex-column justify-content-between align-items-md-center align-items-start gap-2 mb-2">
                <span className="fw-semibold text-primary fs-8">
                  Programs Offered
                </span>
                <div style={{ width: "100%", maxWidth: "200px" }}>
                  <SearchBar
                    search={search}
                    setSearch={setSearch}
                    placeholder="Search..."
                  />
                </div>
              </div>
              <div className="d-flex flex-wrap gap-2 mt-1">
                {filteredPrograms.map((name) => (
                  <Badge
                    key={name}
                    className="fw-normal text-primary rounded-pill fs-7 px-3 py-2"
                    bg="primary-subtle"
                  >
                    {name}
                  </Badge>
                ))}
              </div>
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="primary" onClick={handleClose}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

const isValidHttpUrl = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

function EditUni({ university, onRefresh, onSuccess }) {
  const extractProgramIds = (u, programsList = []) => {
    if (Array.isArray(u?.program_ids) && u.program_ids.length > 0) {
      return u.program_ids
        .map((item) =>
          typeof item === "object" && item !== null ? item.id : item,
        )
        .filter((id) => id !== undefined && id !== null);
    }

    const raw = u?.programs ?? u?.offered_programs ?? [];
    if (!Array.isArray(raw)) return [];

    return raw
      .map((item) => {
        if (typeof item === "object" && item !== null) return item.id;
        if (typeof item === "number") return item;
        const match = programsList.find(
          (p) =>
            p.name.trim().toLowerCase() === String(item).trim().toLowerCase(),
        );
        return match ? match.id : null;
      })
      .filter((id) => id !== undefined && id !== null);
  };

  const toForm = (u, programsList = []) => ({
    name: u?.name ?? "",
    type: u?.type ?? "",
    website: u?.website ?? "",
    facebook: u?.facebook ?? "",
    admission_requirements: u?.admission_requirements ?? "",
    address: u?.address ?? "",
    barangay: u?.barangay ?? "",
    city: u?.city ?? "",
    province: u?.province ?? "",
    phone: u?.phone ?? "",
    email: u?.email ?? "",
    program_ids: extractProgramIds(u, programsList),
  });

  const normalizeForm = (f) => ({
    name: String(f?.name ?? "").trim(),
    type: String(f?.type ?? "").trim(),
    website: String(f?.website ?? "").trim(),
    facebook: String(f?.facebook ?? "").trim(),
    admission_requirements: String(f?.admission_requirements ?? "").trim(),
    address: String(f?.address ?? "").trim(),
    barangay: String(f?.barangay ?? "").trim(),
    city: String(f?.city ?? "").trim(),
    province: String(f?.province ?? "").trim(),
    phone: String(f?.phone ?? "").trim(),
    email: String(f?.email ?? "").trim(),
    program_ids: [
      ...new Set(
        (Array.isArray(f?.program_ids) ? f.program_ids : []).map(Number),
      ),
    ].sort((a, b) => a - b),
  });

  const [form, setForm] = useState(toForm(university));
  const [initialForm, setInitialForm] = useState(toForm(university));
  const [show, setShow] = useState(false);
  const [allPrograms, setAllPrograms] = useState([]);
  const [search, setSearch] = useState("");
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleShow = async () => {
    const initial = toForm(university, allPrograms);
    setForm(initial);
    setInitialForm(initial);
    setSearch("");
    setShowCancelConfirm(false);
    setShow(true);

    try {
      const programsRes = await adminFetch("/admin/programs/");
      const programsData = programsRes.ok ? await programsRes.json() : [];
      const list = Array.isArray(programsData) ? programsData : [];
      setAllPrograms(list);

      let sourceUni = university;
      const detailRes = await adminFetch(
        `/admin/universities/${university.id}/`,
      );
      if (detailRes.ok) {
        sourceUni = await detailRes.json();
      }

      const loadedForm = {
        ...toForm(sourceUni, list),
        program_ids: extractProgramIds(sourceUni, list),
      };

      setForm((prev) => ({ ...prev, ...loadedForm }));
      setInitialForm(loadedForm);
    } catch (err) {
      console.error("Failed to load edit university data:", err);
    }
  };

  const isDirty = useMemo(
    () =>
      JSON.stringify(normalizeForm(form)) !==
      JSON.stringify(normalizeForm(initialForm)),
    [form, initialForm],
  );

  const forceClose = () => {
    setShowCancelConfirm(false);
    setShow(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleRequestClose = () => {
    if (saving) return;
    if (isDirty) {
      setShowCancelConfirm(true);
    } else {
      forceClose();
    }
  };

  const toggleProgram = (id) =>
    setForm((prev) => ({
      ...prev,
      program_ids: prev.program_ids.includes(id)
        ? prev.program_ids.filter((x) => x !== id)
        : [...prev.program_ids, id],
    }));

  const formatMultiContact = (raw) => {
    const items = String(raw || "")
      .split(/\r?\n|[,;]+/)
      .map((item) => item.trim())
      .filter(Boolean);
    return items.length > 0 ? items.join("\n") : null;
  };

  const handleSave = async () => {
    const missing = [];
    if (!String(form.name || "").trim()) missing.push("University Name");
    if (!String(form.type || "").trim()) missing.push("Type");
    if (!String(form.address || "").trim()) missing.push("Address");
    if (!String(form.barangay || "").trim()) missing.push("Barangay");
    if (!String(form.city || "").trim()) missing.push("City");
    if (!String(form.province || "").trim()) missing.push("Province");

    if (missing.length > 0) {
      alert(`Please fill in the required fields: ${missing.join(", ")}.`);
      return;
    }

    if (!isValidHttpUrl(form.website)) {
      alert("Website must be a valid link starting with http:// or https://.");
      return;
    }

    if (!isValidHttpUrl(form.facebook)) {
      alert("Facebook must be a valid link starting with http:// or https://.");
      return;
    }

    if (!isValidHttpUrl(form.admission_requirements)) {
      alert(
        "Admission Details must be a valid link starting with http:// or https://.",
      );
      return;
    }

    const empty = (v) => (String(v).trim() === "" ? null : String(v).trim());

    try {
      const existingRes = await adminFetch("/admin/universities/");
      if (existingRes.ok) {
        const existingList = await existingRes.json();
        const targetName = form.name.trim().toLowerCase();
        const duplicate = Array.isArray(existingList)
          ? existingList.find(
              (u) =>
                u.id !== university.id &&
                String(u?.name || "")
                  .trim()
                  .toLowerCase() === targetName,
            )
          : null;
        if (duplicate) {
          const proceed = window.confirm(
            `Warning: Another university named "${duplicate.name}" already exists. Do you still want to save?`,
          );
          if (!proceed) return;
        }
      }
    } catch {}

    const payload = {
      name: form.name.trim(),
      type: form.type === "" ? null : form.type,
      website: empty(form.website),
      facebook: empty(form.facebook),
      admission_requirements: empty(form.admission_requirements),
      address: empty(form.address),
      barangay: empty(form.barangay),
      city: empty(form.city),
      province: empty(form.province),
      phone: formatMultiContact(form.phone),
      email: formatMultiContact(form.email),
      program_ids: form.program_ids,
    };

    setSaving(true);
    try {
      const res = await adminFetch(`/admin/universities/${university.id}/`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        if (onSuccess) {
          onSuccess("University updated successfully.");
        } else {
          onRefresh?.();
        }
        forceClose();
      } else {
        const errors = await res.json();
        alert("Could not save:\n" + JSON.stringify(errors, null, 2));
      }
    } catch (error) {
      console.error("Failed to update university:", error);
      alert("Could not reach the server.");
    } finally {
      setSaving(false);
    }
  };

  const filteredPrograms = allPrograms.filter((program) =>
    program.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <>
      <Button
        variant="outline-warning"
        onClick={handleShow}
        className="table-btn"
      >
        <i className="bi bi-pencil-fill"></i>
      </Button>

      <Modal
        centered
        scrollable
        show={show}
        onHide={handleRequestClose}
        backdrop="static"
        keyboard={!saving}
        size="lg"
      >
        <Modal.Header closeButton={!saving}>
          <Modal.Title className="fs-5 text-primary">
            Edit University
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="d-flex flex-column gap-3 px-3 px-md-4 py-3 fs-7">
          <div className="border rounded p-3">
            <Row className="g-2">
              <Col xs={12} md={8}>
                <Form.Group>
                  <Form.Label className="fs-7 text-primary fw-semibold">
                    University Name <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="text"
                    size="sm"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    disabled={saving}
                    required
                  />
                </Form.Group>
              </Col>
              <Col xs={12} md={4}>
                <Form.Group>
                  <Form.Label className="fs-7 text-primary fw-semibold">
                    Type <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Select
                    size="sm"
                    name="type"
                    value={form.type}
                    onChange={handleChange}
                    disabled={saving}
                    required
                  >
                    <option value="">Select type...</option>
                    <option value="SUC">SUC</option>
                    <option value="LUC">LUC</option>
                    <option value="Private">Private</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
          </div>

          <div className="border rounded p-3">
            <div className="fs-7 text-primary fw-semibold mb-2">Links</div>
            <Row className="g-2">
              <Col xs={12} md={6}>
                <Form.Group>
                  <Form.Label className="fs-9 mb-1">Website</Form.Label>
                  <Form.Control
                    type="url"
                    size="sm"
                    name="website"
                    placeholder="https://example.edu.ph"
                    value={form.website}
                    onChange={handleChange}
                    disabled={saving}
                  />
                </Form.Group>
              </Col>
              <Col xs={12} md={6}>
                <Form.Group>
                  <Form.Label className="fs-9 mb-1">Facebook</Form.Label>
                  <Form.Control
                    type="url"
                    size="sm"
                    name="facebook"
                    placeholder="https://facebook.com/..."
                    value={form.facebook}
                    onChange={handleChange}
                    disabled={saving}
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row className="g-2 mt-2">
              <Col xs={12}>
                <Form.Group>
                  <Form.Label className="fs-9 text-primary fw-semibold mb-1">
                    Admission Details
                  </Form.Label>
                  <Form.Control
                    type="url"
                    size="sm"
                    name="admission_requirements"
                    placeholder="https://example.edu.ph/admissions"
                    value={form.admission_requirements}
                    onChange={handleChange}
                    disabled={saving}
                  />
                </Form.Group>
              </Col>
            </Row>
          </div>

          <div className="border rounded p-3">
            <div className="fs-7 text-primary fw-semibold mb-2">Location</div>
            <Row className="g-2">
              <Col xs={12}>
                <Form.Group>
                  <Form.Label className="fs-9 mb-1">
                    Address <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="text"
                    size="sm"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    disabled={saving}
                    required
                  />
                </Form.Group>
              </Col>
              <Col xs={12} md={4}>
                <Form.Group>
                  <Form.Label className="fs-9 mb-1">
                    Baranggay <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="text"
                    size="sm"
                    name="barangay"
                    value={form.barangay}
                    onChange={handleChange}
                    disabled={saving}
                    required
                  />
                </Form.Group>
              </Col>
              <Col xs={12} md={4}>
                <Form.Group>
                  <Form.Label className="fs-9 mb-1">
                    City <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="text"
                    size="sm"
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    disabled={saving}
                    required
                  />
                </Form.Group>
              </Col>
              <Col xs={12} md={4}>
                <Form.Group>
                  <Form.Label className="fs-9 mb-1">
                    Province <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="text"
                    size="sm"
                    name="province"
                    value={form.province}
                    onChange={handleChange}
                    disabled={saving}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
          </div>

          <div className="border rounded p-3">
            <div className="fs-7 text-primary fw-semibold mb-2">Contact</div>
            <Row className="g-2">
              <Col xs={12} md={6}>
                <Form.Group>
                  <Form.Label className="fs-9 mb-1">Phone</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    size="sm"
                    name="phone"
                    placeholder="One per line or separated by commas"
                    value={form.phone}
                    onChange={handleChange}
                    disabled={saving}
                  />
                </Form.Group>
              </Col>
              <Col xs={12} md={6}>
                <Form.Group>
                  <Form.Label className="fs-9 mb-1">Email</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    size="sm"
                    name="email"
                    placeholder="One per line or separated by commas"
                    value={form.email}
                    onChange={handleChange}
                    disabled={saving}
                  />
                </Form.Group>
              </Col>
            </Row>
          </div>

          <div className="border rounded p-3">
            <div className="d-flex flex-md-row flex-column justify-content-between align-items-md-center align-items-start gap-2 mb-2">
              <Form.Label className="fs-7 text-primary fw-semibold mb-0">
                Programs Offered by the University
              </Form.Label>
              <div style={{ width: "100%", maxWidth: "200px" }}>
                <SearchBar
                  search={search}
                  setSearch={setSearch}
                  placeholder="Search..."
                />
              </div>
            </div>
            <div className="d-flex flex-column gap-2">
              {filteredPrograms.map((program) => (
                <div
                  key={program.id}
                  className="border rounded px-2 py-1 d-flex align-items-center"
                >
                  <Form.Check
                    type="checkbox"
                    label={program.name}
                    size="sm"
                    checked={form.program_ids.includes(program.id)}
                    onChange={() => toggleProgram(program.id)}
                    disabled={saving}
                  />
                </div>
              ))}
            </div>
          </div>
        </Modal.Body>

        <Modal.Footer>
          <Button
            variant="outline-primary"
            onClick={handleRequestClose}
            disabled={saving}
          >
            Cancel
          </Button>

          <Button variant="primary" onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </Modal.Footer>
      </Modal>
      <CancelModal
        show={showCancelConfirm}
        busy={saving}
        onKeepEditing={() => setShowCancelConfirm(false)}
        onConfirmCancel={forceClose}
        title="Discard university changes?"
        message={`Are you sure you want to cancel? Unsaved changes to ${form.name || university?.name || "this university"} will be lost.`}
        keepLabel="Keep Editing"
        confirmLabel="Discard Changes"
      />
    </>
  );
}

function DeleteUni({ university, onRefresh, onSuccess }) {
  const [show, setShow] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleShow = () => {
    setErrorMsg("");
    setShow(true);
  };
  const handleClose = () => {
    if (submitting) return;
    setShow(false);
  };

  const handleArchive = async () => {
    setSubmitting(true);
    setErrorMsg("");
    try {
      const response = await adminFetch(
        `/admin/universities/${university.id}/archive/`,
        {
          method: "POST",
        },
      );
      if (response.ok) {
        if (onSuccess) {
          onSuccess("University archived.");
        } else {
          onRefresh?.();
        }
        setShow(false);
      } else {
        setErrorMsg("Could not archive this university. Please try again.");
      }
    } catch (error) {
      console.error("Failed to archive university:", error);
      setErrorMsg("Could not reach the server.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Button
        variant="outline-danger"
        onClick={handleShow}
        className="table-btn"
        title="Archive university"
      >
        <i className="bi bi-archive-fill"></i>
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
            Archive University
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="d-flex flex-column gap-2 px-4 px-md-5 py-3 fs-6">
          <span>
            Are you sure you want to archive <strong>{university.name}</strong>?
            It will be hidden from active lists and can be restored later.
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

function RestoreUni({ university, onRefresh, onSuccess }) {
  const [show, setShow] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleShow = () => {
    setErrorMsg("");
    setShow(true);
  };
  const handleClose = () => {
    if (submitting) return;
    setShow(false);
  };

  const handleRestore = async () => {
    setSubmitting(true);
    setErrorMsg("");
    try {
      const response = await adminFetch(
        `/admin/universities/${university.id}/restore/`,
        {
          method: "POST",
        },
      );
      if (response.ok) {
        if (onSuccess) {
          onSuccess("University restored.");
        } else {
          onRefresh?.();
        }
        setShow(false);
      } else {
        setErrorMsg("Could not restore this university. Please try again.");
      }
    } catch (error) {
      console.error("Failed to restore university:", error);
      setErrorMsg("Could not reach the server.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Button
        variant="outline-success"
        onClick={handleShow}
        className="table-btn"
        title="Restore university"
      >
        <i className="bi bi-arrow-counterclockwise"></i>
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
            Restore University
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="d-flex flex-column gap-2 px-4 px-md-5 py-3 fs-6">
          <span>
            Restore <strong>{university.name}</strong> back to the active
            universities list?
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

function PermanentDeleteUni({ university, onRefresh, onSuccess }) {
  const [show, setShow] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleShow = () => {
    setErrorMsg("");
    setShow(true);
  };

  const handleClose = () => {
    if (submitting) return;
    setShow(false);
  };

  const handlePermanentDelete = async () => {
    setSubmitting(true);
    setErrorMsg("");
    try {
      const response = await adminFetch(
        `/admin/universities/${university.id}/`,
        {
          method: "DELETE",
        },
      );
      if (response.ok) {
        if (onSuccess) {
          onSuccess("University permanently deleted.");
        } else {
          onRefresh?.();
        }
        setShow(false);
      } else {
        setErrorMsg("Could not delete this university. Please try again.");
      }
    } catch (error) {
      console.error("Failed to permanently delete university:", error);
      setErrorMsg("Could not reach the server.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Button
        variant="outline-danger"
        onClick={handleShow}
        className="table-btn"
        title="Delete permanently"
      >
        <i className="bi bi-trash-fill"></i>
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
            Permanently delete <strong>{university.name}</strong>? This cannot
            be undone.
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

export { ViewUni, EditUni, DeleteUni, RestoreUni, PermanentDeleteUni };
