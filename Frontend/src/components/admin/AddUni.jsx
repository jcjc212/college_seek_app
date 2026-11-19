import { useState } from "react";
import { Button, Modal, Form, Row, Col } from "react-bootstrap";
import "../../Admin.css";
import { programs } from "../../mockData";
import SearchBar from "../common/SearchBar";

function AddUni({ university }) {
  const [show, setShow] = useState(false);
  const handleShow = () => setShow(true);
  const handleClose = () => setShow(false);
  const handleSave = () => {
    handleClose();
  };

  const [search, setSearch] = useState("");

  const filteredPrograms = programs.filter((program) =>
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
                <Form.Control type="text" size="sm" />
              </Form.Group>{" "}
            </Col>
          </Row>

          <Row className="border rounded p-2">
            <span className="fs-7 text-primary fw-semibold">Links</span>
            <Col>
              <Form.Group>
                <Form.Label className="fs-9 mb-0">Website</Form.Label>
                <Form.Control type="text" size="sm" />
              </Form.Group>
            </Col>
            <Col>
              <Form.Group>
                <Form.Label className="fs-9 mb-0">Facebook</Form.Label>
                <Form.Control type="text" size="sm" />
              </Form.Group>
            </Col>
          </Row>
          <Row className="border rounded p-2">
            <span className="fs-7 text-primary fw-semibold">Location</span>

            <Row>
              <Col>
                <Form.Group>
                  <Form.Label className="fs-9 mb-0">Address</Form.Label>
                  <Form.Control type="text" size="sm" />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col>
                <Form.Group>
                  <Form.Label className="fs-9 mb-0">Baranggay</Form.Label>
                  <Form.Control type="text" size="sm" />
                </Form.Group>
              </Col>
              <Col>
                <Form.Group>
                  <Form.Label className="fs-9 mb-0">City</Form.Label>
                  <Form.Control type="text" size="sm" />
                </Form.Group>
              </Col>
              <Col>
                <Form.Group>
                  <Form.Label className="fs-9 mb-0">Province</Form.Label>
                  <Form.Control type="text" size="sm" />
                </Form.Group>
              </Col>
            </Row>
          </Row>
          <Row className="border rounded p-2">
            <span className="fs-7 text-primary fw-semibold">Contact</span>
            <Col>
              <Form.Label className="fs-9 mb-0">Phone</Form.Label>
              <Form.Control type="text" size="sm" />
            </Col>
            <Col>
              <Form.Label className="fs-9 mb-0">Email</Form.Label>
              <Form.Control type="text" size="sm" />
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
                  <Form.Control type="number" size="sm" />
                </div>
                <div>
                  <Form.Label className="fs-9 mb-0">Max. Tuition</Form.Label>
                  <Form.Control type="number" size="sm" />
                </div>
              </div>
            </Col>

            <Col className="border rounded p-2">
              <span className="fs-7 text-primary fw-semibold">
                Admission Period
              </span>
              <div className="d-flex gap-2 mt-1">
                <div>
                  <Form.Label className="fs-9 mb-0">Start Date</Form.Label>
                  <Form.Control type="date" size="sm" />
                </div>
                <div>
                  <Form.Label className="fs-9 mb-0">End Date</Form.Label>
                  <Form.Control type="date" size="sm" />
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
                  value="true"
                  size="sm"
                />
                <Form.Check
                  inline
                  type="radio"
                  label="No"
                  name="scholarship"
                  value="false"
                  size="sm"
                />
              </div>
            </div>
          </Row>
          <Row className="border rounded p-2">
            <Col>
              <Form.Label className="text-primary fw-semibold">
                Admission Requirements
              </Form.Label>
              <Form.Control as="textarea" rows={4} size="sm" />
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
                <div className="border rounded p-1 mt-2 d-flex align-items-center">
                  <Form.Check
                    type="checkbox"
                    label={program.name}
                    value="1"
                    size="sm"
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
