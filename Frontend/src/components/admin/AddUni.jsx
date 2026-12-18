import { useMemo, useState } from "react";
import { Button, Modal, Form, Row, Col } from "react-bootstrap";
import "../../admin.css";
import SearchBar from "../common/SearchBar";
import { adminFetch } from "../../utils/api";
import CancelModal from "../admin/CancelModal";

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

const EMPTY_FORM = {
  name: "",
  type: "",
  website: "",
  facebook: "",
  address: "",
  barangay: "",
  city: "",
  province: "",
  phone: "",
  email: "",
  admission_requirements: "",
  program_ids: [],
};

function AddUni({ onRefresh, onSuccess }) {
  const normalizeForm = (f) => ({
    name: String(f?.name ?? "").trim(),
    type: String(f?.type ?? "").trim(),
    website: String(f?.website ?? "").trim(),
    facebook: String(f?.facebook ?? "").trim(),
    address: String(f?.address ?? "").trim(),
    barangay: String(f?.barangay ?? "").trim(),
    city: String(f?.city ?? "").trim(),
    province: String(f?.province ?? "").trim(),
    phone: String(f?.phone ?? "").trim(),
    email: String(f?.email ?? "").trim(),
    admission_requirements: String(f?.admission_requirements ?? "").trim(),
    program_ids: [
      ...new Set(
        (Array.isArray(f?.program_ids) ? f.program_ids : []).map(Number),
      ),
    ].sort((a, b) => a - b),
  });

  const toggleProgram = (id) =>
    setForm((prev) => ({
      ...prev,
      program_ids: prev.program_ids.includes(id)
        ? prev.program_ids.filter((x) => x !== id)
        : [...prev.program_ids, id],
    }));

  const [form, setForm] = useState(EMPTY_FORM);
  const [show, setShow] = useState(false);
  const [allPrograms, setAllPrograms] = useState([]);

  const [search, setSearch] = useState("");

  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  const [saving, setSaving] = useState(false);

  const isDirty = useMemo(
    () =>
      JSON.stringify(normalizeForm(form)) !==
      JSON.stringify(normalizeForm(EMPTY_FORM)),
    [form],
  );

  const handleShow = () => {
    setForm(EMPTY_FORM);
    setSearch("");
    setShowCancelConfirm(false);
    setShow(true);
    adminFetch("/admin/programs/")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setAllPrograms(Array.isArray(data) ? data : []))
      .catch(() => {});
  };

  const forceClose = () => {
    setShowCancelConfirm(false);
    setForm(EMPTY_FORM);
    setSearch("");
    setShow(false);
  };

  const handleRequestClose = () => {
    if (saving) return;
    if (isDirty) {
      setShowCancelConfirm(true);
    } else {
      forceClose();
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    const missing = [];
    if (!form.name.trim()) missing.push("University Name");
    if (!form.type.trim()) missing.push("Type");
    if (!form.address.trim()) missing.push("Address");
    if (!form.barangay.trim()) missing.push("Barangay");
    if (!form.city.trim()) missing.push("City");
    if (!form.province.trim()) missing.push("Province");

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

    const empty = (v) => (v.trim() === "" ? null : v.trim());
    const formatMultiContact = (raw) => {
      const items = String(raw || "")
        .split(/\r?\n|[,;]+/)
        .map((item) => item.trim())
        .filter(Boolean);
      return items.length > 0 ? items.join("\n") : null;
    };

    try {
      const existingRes = await adminFetch("/admin/universities/");
      if (existingRes.ok) {
        const existingList = await existingRes.json();
        const targetName = form.name.trim().toLowerCase();
        const duplicate = Array.isArray(existingList)
          ? existingList.find(
              (u) =>
                String(u?.name || "")
                  .trim()
                  .toLowerCase() === targetName,
            )
          : null;
        if (duplicate) {
          const proceed = window.confirm(
            `Warning: A university named "${duplicate.name}" already exists. Do you still want to add it?`,
          );
          if (!proceed) return;
        }
      }
    } catch {}

    const payload = {
      name: form.name.trim(),
      type: form.type.trim(),
      website: empty(form.website),
      facebook: empty(form.facebook),
      address: form.address.trim(),
      barangay: form.barangay.trim(),
      city: form.city.trim(),
      province: form.province.trim(),
      phone: formatMultiContact(form.phone),
      email: formatMultiContact(form.email),
      admission_requirements: empty(form.admission_requirements),
      program_ids: form.program_ids,
    };

    setSaving(true);
    try {
      const res = await adminFetch("/admin/universities/", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        onRefresh?.();
        onSuccess?.("University added successfully.");
        forceClose();
      } else {
        const errors = await res.json();
        alert("Could not save:\n" + JSON.stringify(errors, null, 2));
      }
    } catch (error) {
      console.error("Failed to add university:", error);
      alert("Could not reach the server.");
    } finally {
      // Always release the save lock even if the request fails.
      setSaving(false);
    }
  };

  const filteredPrograms = allPrograms.filter((program) =>
    program.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <>
      <Button variant="primary" size="sm" onClick={handleShow}>
        <i className="bi bi-plus-circle me-1"></i>
        Add University
      </Button>

      <Modal
        centered
        scrollable
        show={show}
        onHide={handleRequestClose}
        backdrop="static"
        backdropClassName="cancel-modal-backdrop"
        keyboard={!saving}
        size="lg"
        style={{
          "--bs-modal-margin": "1rem",
          paddingLeft: "1rem",
          paddingRight: "1rem",
        }}
      >
        <Modal.Header closeButton={!saving}>
          <Modal.Title className="fs-5 text-primary">
            Add University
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
                    <option value="Private">Private</option>
                    <option value="SUC">SUC</option>
                    <option value="LUC">LUC</option>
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
            {saving ? "Saving..." : "Save"}
          </Button>
        </Modal.Footer>
      </Modal>

      <CancelModal
        show={showCancelConfirm}
        busy={saving}
        onKeepEditing={() => setShowCancelConfirm(false)}
        onConfirmCancel={forceClose}
        title="Discard new university?"
        message={`Are you sure you want to cancel? Unsaved details for ${form.name.trim() || "this university"} will be lost.`}
        keepLabel="Keep Editing"
        confirmLabel="Discard"
      />
    </>
  );
}

export default AddUni;
