import { useState } from "react";
import { Button, Modal, Form, Row, Col } from "react-bootstrap";
import "../../Admin.css";
import SearchBar from "../common/SearchBar";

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
    scholarship_available: false,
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
    fetch(`${import.meta.env.VITE_DJANGO_BASE_URL}/api/programs/`)
      .then((res) => res.json())
      .then((data) => setAllPrograms(data));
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
      scholarship_available: form.scholarship_available,
      admission_requirements: form.admission_requirements,
      program_ids: form.program_ids,
    };

    try {
      const res = await fetch(
        `${import.meta.env.VITE_DJANGO_BASE_URL}/api/admin/universities/`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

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
        <i class="bi bi-plus"></i>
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

        <Modal.Body className="d-flex flex-column gap-3 px-5 py-3 fs-7">
          <Row className="border rounded p-2">
            <Col>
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
              </Form.Group>{" "}
            </Col>
          </Row>

          <Row className="border rounded p-2">
            <span className="fs-7 text-primary fw-semibold">Links</span>
            <Col>
              <Form.Group>
                <Form.Label className="fs-9 mb-0">Website</Form.Label>
                <Form.Control
                  type="text"
                  size="sm"
                  name="website"
                  value={form.website}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>
            <Col>
              <Form.Group>
                <Form.Label className="fs-9 mb-0">Facebook</Form.Label>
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
          <Row className="border rounded p-2">
            <span className="fs-7 text-primary fw-semibold">Location</span>

            <Row>
              <Col>
                <Form.Group>
                  <Form.Label className="fs-9 mb-0">Address</Form.Label>
                  <Form.Control
                    type="text"
                    size="sm"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col>
                <Form.Group>
                  <Form.Label className="fs-9 mb-0">Baranggay</Form.Label>
                  <Form.Control
                    type="text"
                    size="sm"
                    name="barangay"
                    value={form.barangay}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col>
                <Form.Group>
                  <Form.Label className="fs-9 mb-0">City</Form.Label>
                  <Form.Control
                    type="text"
                    size="sm"
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col>
                <Form.Group>
                  <Form.Label className="fs-9 mb-0">Province</Form.Label>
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
          </Row>
          <Row className="border rounded p-2">
            <span className="fs-7 text-primary fw-semibold">Contact</span>
            <Col>
              <Form.Label className="fs-9 mb-0">Phone</Form.Label>
              <Form.Control
                type="text"
                size="sm"
                name="phone"
                value={form.phone}
                onChange={handleChange}
              />
            </Col>
            <Col>
              <Form.Label className="fs-9 mb-0">Email</Form.Label>
              <Form.Control
                type="text"
                size="sm"
                name="email"
                value={form.email}
                onChange={handleChange}
              />
            </Col>
          </Row>
          <Row className="d-flex gap-2">
            <Col className="border rounded p-2">
              <span className="fs-7 text-primary fw-semibold">
                Tuition Range
              </span>
              <div className="d-flex gap-2 mt-1 ">
                <div>
                  <Form.Label className="fs-9 mb-0">Min. Tuition</Form.Label>
                  <Form.Control
                    type="number"
                    size="sm"
                    name="min_tuition"
                    value={form.min_tuition}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <Form.Label className="fs-9 mb-0">Max. Tuition</Form.Label>
                  <Form.Control
                    type="number"
                    size="sm"
                    name="max_tuition"
                    value={form.max_tuition}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </Col>
          </Row>

          <Row>
            <div className="d-flex gap-2 justify-content-between border rounded p-2">
              <Form.Label className="fs-7 mb-0 text-primary fw-semibold">
                University Scholarship
              </Form.Label>
              <div>
                <Form.Check
                  inline
                  type="radio"
                  label="Yes"
                  name="scholarship"
                  size="sm"
                  checked={form.scholarship_available === true}
                  onChange={() =>
                    setForm((prev) => ({
                      ...prev,
                      scholarship_available: true,
                    }))
                  }
                />
                <Form.Check
                  inline
                  type="radio"
                  label="No"
                  name="scholarship"
                  size="sm"
                  checked={form.scholarship_available === false}
                  onChange={() =>
                    setForm((prev) => ({
                      ...prev,
                      scholarship_available: false,
                    }))
                  }
                />
              </div>
            </div>
          </Row>
          <Row className="border rounded p-2">
            <Col>
              <Form.Label className="text-primary fw-semibold">
                Admission Requirements
              </Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                size="sm"
                name="admission_requirements"
                value={form.admission_requirements}
                onChange={handleChange}
              />
            </Col>
          </Row>

          <Row className="border rounded p-2">
            <Col>
              <div className="d-flex justify-content-between align-items-center">
                <Form.Label className="text-primary fw-semibold">
                  Programs Offered by the University
                </Form.Label>
                <SearchBar
                  search={search}
                  setSearch={setSearch}
                  placeholder="Search Program..."
                />
              </div>
              {filteredPrograms.map((program) => (
                <div
                  key={program.id}
                  className="border rounded p-1 mt-2 d-flex align-items-center"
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
            </Col>
          </Row>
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
