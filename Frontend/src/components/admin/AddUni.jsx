import { useState } from "react";
import { Button, Modal, Form, Row, Col } from "react-bootstrap";
import "../../admin.css";
import SearchBar from "../common/SearchBar";
import { adminFetch } from "../../utils/api";

function AddUni({ onRefresh }) {
  const emptyForm = {
    name: "",
    website: "",
    facebook: "",
    address: "",
    barangay: "",
    city: "",
    province: "",
    phone: "",
    email: "",
    min_tuition: "",
    max_tuition: "",
    admission_requirements: "",
    program_ids: [],
  };

  const toggleProgram = (id) =>
    setForm((prev) => ({
      ...prev,
      program_ids: prev.program_ids.includes(id)
        ? prev.program_ids.filter((x) => x !== id)
        : [...prev.program_ids, id],
    }));

  const [form, setForm] = useState(emptyForm);
  const [show, setShow] = useState(false);
  const [allPrograms, setAllPrograms] = useState([]);

  const handleShow = () => {
    setShow(true);
    adminFetch("/admin/programs/")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setAllPrograms(Array.isArray(data) ? data : []))
      .catch(() => {});
  };
  const handleClose = () => {
    setForm(emptyForm);
    setShow(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      alert("University name is required.");
      return;
    }

    const empty = (v) => (v.trim() === "" ? null : v.trim());
    const payload = {
      name: form.name.trim(),
      website: empty(form.website),
      facebook: empty(form.facebook),
      address: empty(form.address),
      barangay: empty(form.barangay),
      city: empty(form.city),
      province: empty(form.province),
      phone: empty(form.phone),
      email: empty(form.email),
      min_tuition: form.min_tuition === "" ? 0 : Number(form.min_tuition),
      max_tuition: form.max_tuition === "" ? 0 : Number(form.max_tuition),
      admission_requirements: form.admission_requirements,
      program_ids: form.program_ids,
    };

    try {
      const res = await adminFetch("/admin/universities/", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        onRefresh();
        handleClose();
      } else {
        const errors = await res.json();
        alert("Could not save:\n" + JSON.stringify(errors, null, 2));
      }
    } catch (error) {
      console.error("Failed to add university:", error);
      alert("Could not reach the server.");
    }
  };
  const [search, setSearch] = useState("");

  const filteredPrograms = allPrograms.filter((program) =>
    program.name.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <Button
        variant="primary"
        size="sm"
        onClick={handleShow}
        className="text-white d-md-inline-flex d-none align-items-center gap-2"
      >
        <i className="bi bi-plus-circle"></i>
        Add University
      </Button>

      <Button
        variant="primary"
        size="sm"
        onClick={handleShow}
        className="text-white d-inline-flex d-md-none align-items-center rounded-circle gap-2 add-uni fs-2"
      >
        <i className="bi bi-plus"></i>
      </Button>

      <Modal
        centered
        scrollable
        show={show}
        onHide={handleClose}
        backdrop="static"
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title className="fs-5 text-primary">
            Add University
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="d-flex flex-column gap-3 px-3 px-md-4 py-3 fs-7">
          <div className="border rounded p-3">
            <Row className="g-2">
              <Col xs={12}>
                <Form.Group>
                  <Form.Label className="fs-7 text-primary fw-semibold">
                    University Name
                  </Form.Label>
                  <Form.Control
                    type="text"
                    size="sm"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                  />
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
                    type="text"
                    size="sm"
                    name="website"
                    value={form.website}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col xs={12} md={6}>
                <Form.Group>
                  <Form.Label className="fs-9 mb-1">Facebook</Form.Label>
                  <Form.Control
                    type="text"
                    size="sm"
                    name="facebook"
                    value={form.facebook}
                    onChange={handleChange}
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
                    type="text"
                    size="sm"
                    name="admission_requirements"
                    value={form.admission_requirements}
                    onChange={handleChange}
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
                  <Form.Label className="fs-9 mb-1">Address</Form.Label>
                  <Form.Control
                    type="text"
                    size="sm"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col xs={12} md={4}>
                <Form.Group>
                  <Form.Label className="fs-9 mb-1">Baranggay</Form.Label>
                  <Form.Control
                    type="text"
                    size="sm"
                    name="barangay"
                    value={form.barangay}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col xs={12} md={4}>
                <Form.Group>
                  <Form.Label className="fs-9 mb-1">City</Form.Label>
                  <Form.Control
                    type="text"
                    size="sm"
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col xs={12} md={4}>
                <Form.Group>
                  <Form.Label className="fs-9 mb-1">Province</Form.Label>
                  <Form.Control
                    type="text"
                    size="sm"
                    name="province"
                    value={form.province}
                    onChange={handleChange}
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
                    type="text"
                    size="sm"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col xs={12} md={6}>
                <Form.Group>
                  <Form.Label className="fs-9 mb-1">Email</Form.Label>
                  <Form.Control
                    type="text"
                    size="sm"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
            </Row>
          </div>

          <div className="border rounded p-3">
            <div className="fs-7 text-primary fw-semibold mb-2">
              Tuition Range
            </div>
            <Row className="g-2">
              <Col xs={12} sm={6}>
                <Form.Group>
                  <Form.Label className="fs-9 mb-1">Min. Tuition</Form.Label>
                  <Form.Control
                    type="number"
                    size="sm"
                    name="min_tuition"
                    value={form.min_tuition}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col xs={12} sm={6}>
                <Form.Group>
                  <Form.Label className="fs-9 mb-1">Max. Tuition</Form.Label>
                  <Form.Control
                    type="number"
                    size="sm"
                    name="max_tuition"
                    value={form.max_tuition}
                    onChange={handleChange}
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
                  />
                </div>
              ))}
            </div>
          </div>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="outline-primary" onClick={handleClose}>
            Cancel
          </Button>

          <Button variant="primary" onClick={handleSave}>
            Save
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export default AddUni;
