import { useState } from "react";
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

function ViewUni({ university }) {
  const [show, setShow] = useState(false);
  const handleShow = () => setShow(true);
  const handleClose = () => setShow(false);
  const [search, setSearch] = useState("");

  const filteredPrograms = (university.programs || []).filter((name) =>
    name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <>
      <Button
        variant="outline-primary"
        onClick={handleShow}
        className="table-btn"
      >
        <i class="bi bi-eye-fill"></i>
      </Button>

      <Modal centered scrollable show={show} onHide={handleClose} size="lg">
        <Modal.Header closeButton>
          <Modal.Title className="fs-5 text-primary">
            University Details
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="d-flex flex-column gap-2 px-5 py-3 fs-7">
          <div className="d-flex flex-column gap-1">
            <div className="d-flex justify-content-between align-items-center">
              <h5 className="fw-semibold text-primary m-0">
                {university.name}
              </h5>
              <div className="d-flex gap-1 w-25 justify-content-end">
                <Button
                  className="fs-4 icon-btn border-0 d-inline-flex align-items-center justify-content-center"
                  variant="icon-transparent"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i class="bi bi-facebook"></i>
                </Button>
                <Button
                  className="text-white rounded-pill d-md-block d-none fs-8 px-2 py-1 lh-1 d-flex align-items-center justify-content-center"
                  size="sm"
                  variant="outline-primary"
                >
                  Visit Website
                </Button>
                <Button
                  className="fs-5 icon-btn rounded-circle border-0 d-inline-flex align-items-center justify-content-center"
                  variant="outline-primary"
                  size="sm"
                >
                  <i class="bi bi-box-arrow-up-right"></i>
                </Button>
              </div>
            </div>
            <div className="d-flex gap-2 align-items-center">
              <i class="bi bi-geo-alt text-primary"></i>
              <span className="fs-8 text-muted">
                {university.address}, {university.barangay}, {university.city},{" "}
                {university.province}
              </span>
            </div>
          </div>
          <hr className="my-2 divider-light" />
          <div className=" p-1 rounded d-flex flex-column gap-4">
            <Row className="gap-2 gap-md-0">
              <Col className="d-flex flex-column gap-1 border-md-end" sm={12}>
                <span className="fw-semibold fs-8 text-primary">
                  Tuition Range
                </span>
                <span>
                  ₱{university.min_tuition} - ₱{university.max_tuition}
                </span>
              </Col>
              <Col className="d-flex flex-column gap-1 border-md-end" sm={12}>
                <span className="fw-semibold fs-8 text-primary">Phone</span>
                <span>{university.phone}</span>
              </Col>
              <Col className="d-flex flex-column gap-1">
                <span className="fw-semibold fs-8 text-primary">Email</span>
                <span className="text-break">{university.email}</span>
              </Col>
            </Row>
            <hr className="my-0 divider-light" />
            <Row className="gap-2 gap-md-0">
              <Col className="d-flex flex-column gap-1">
                <span className="fw-semibold fs-8 text-primary">
                  University Scholarship
                </span>
                {university.scholarship_available ? (
                  <span>Available for eligible students</span>
                ) : (
                  <span> No scholarship available</span>
                )}
              </Col>
            </Row>
            <hr className="my-0 divider-light" />
            <Row>
              <Col className="d-flex flex-column gap-1">
                <span className="fw-semibold fs-8 text-primary">
                  Admission Requirements
                </span>
                <ul>
                  {(university.admission_requirements || "")
                    .split("\n")
                    .filter(Boolean)
                    .map((reqs) => (
                      <li key={reqs}>{reqs}</li>
                    ))}
                </ul>
              </Col>
            </Row>
          </div>
          <hr className="my-0 divider-light" />
          <Row>
            <Col>
              <div className="d-flex flex-md-row flex-column justify-content-between align-items-md-center align-items-start">
                <span className="fw-semibold text-primary fs-8">
                  Programs Offered
                </span>
                <SearchBar
                  search={search}
                  setSearch={setSearch}
                  placeholder="Search Program..."
                />
              </div>
              <div className="d-flex flex-wrap gap-1 mt-1">
                {filteredPrograms.map((name) => (
                  <Badge
                    key={name}
                    className="rounded fw-normal text-primary rounded-pill fs-7 p-2"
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

function EditUni({ university, onRefresh }) {
  const toForm = (u) => ({
    name: u.name ?? "",
    website: u.website ?? "",
    facebook: u.facebook ?? "",
    address: u.address ?? "",
    barangay: u.barangay ?? "",
    city: u.city ?? "",
    province: u.province ?? "",
    phone: u.phone ?? "",
    email: u.email ?? "",
    min_tuition: u.min_tuition ?? "",
    max_tuition: u.max_tuition ?? "",
    scholarship_available: u.scholarship_available ?? false,
    admission_requirements: u.admission_requirements ?? "",
    program_ids: u.program_ids ?? [],
  });

  const [form, setForm] = useState(toForm(university));
  const [show, setShow] = useState(false);
  const [allPrograms, setAllPrograms] = useState([]);

  const handleShow = () => {
    setForm(toForm(university));
    setShow(true);
    fetch(`${import.meta.env.VITE_DJANGO_BASE_URL}/api/programs/`)
      .then((res) => res.json())
      .then((data) => setAllPrograms(data));
  };
  const handleClose = () => setShow(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const toggleProgram = (id) =>
    setForm((prev) => ({
      ...prev,
      program_ids: prev.program_ids.includes(id)
        ? prev.program_ids.filter((x) => x !== id)
        : [...prev.program_ids, id],
    }));

  const handleSave = async () => {
    if (!form.name.trim()) {
      alert("University name is required.");
      return;
    }

    const empty = (v) => (String(v).trim() === "" ? null : String(v).trim());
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
        `${import.meta.env.VITE_DJANGO_BASE_URL}/api/admin/universities/${university.id}/`,
        {
          method: "PATCH",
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
      console.error("Failed to update university:", error);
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
        onHide={handleClose}
        backdrop="static"
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title className="fs-5 text-primary">
            Edit University
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="d-flex flex-column gap-2 px-4 py-3 fs-7">
          <Row className="border rounded px-2 py-3">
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

          <Row className="border rounded px-2 py-3">
            <span className="fs-7 text-primary fw-semibold">Links</span>
            <Col sm={12}>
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
          <Row className="border rounded px-2 py-3">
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
              <Col sm={12}>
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
              <Col sm={12}>
                <Form.Group>
                  <Form.Label className="fs-9 mb-0">City</Form.Label>
                  <Form.Control
                    type="text"
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    size="sm"
                  />
                </Form.Group>
              </Col>
              <Col sm={12}>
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
          <Row className="border rounded px-2 py-3">
            <span className="fs-7 text-primary fw-semibold">Contact</span>
            <Col sm={12}>
              <Form.Label className="fs-9 mb-0">Phone</Form.Label>
              <Form.Control
                type="text"
                size="sm"
                name="phone"
                value={form.phone}
                onChange={handleChange}
              />
            </Col>
            <Col sm={12}>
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
            <Col className="border rounded px-2 py-3">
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
            <div className="d-flex gap-2 justify-content-between align-items-center border rounded px-2 py-3">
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
          <Row className="border rounded px-2 py-3">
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

          <Row className="border rounded px-2 py-3">
            <Col>
              <div className="d-flex flex-md-row flex-column justify-content-between align-items-md-center align-items-start">
                <Form.Label className="text-primary fw-semibold">
                  Programs Offered by the University
                </Form.Label>
                <SearchBar
                  search={search}
                  setSearch={setSearch}
                  placeholder="Search University..."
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
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

function DeleteUni({ university, onRefresh }) {
  const [show, setShow] = useState(false);

  const handleShow = () => setShow(true);
  const handleClose = () => setShow(false);

  const handleDelete = async () => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_DJANGO_BASE_URL}/api/admin/universities/${university.id}/`,
        {
          method: "DELETE",
        },
      );
      if (response.ok) {
        onRefresh();
        handleClose();
      }
    } catch (error) {
      console.error("Failed to delete university:", error);
    }
  };

  return (
    <>
      <Button
        variant="outline-danger"
        onClick={handleShow}
        className="table-btn"
      >
        <i className="bi bi-trash-fill"></i>
      </Button>

      <Modal centered scrollable show={show} onHide={handleClose} size="md">
        <Modal.Header closeButton>
          <Modal.Title className="fs-5 text-primary">
            Delete University
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="d-flex flex-column gap-2 px-5 py-3 fs-6">
          Are you sure you want to delete this university?
        </Modal.Body>

        <Modal.Footer>
          <Button variant="outline-primary" onClick={handleClose}>
            Cancel
          </Button>

          <Button variant="danger" onClick={handleDelete}>
            Confirm
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export { ViewUni, EditUni, DeleteUni };
