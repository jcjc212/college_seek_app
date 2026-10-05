import { useState } from "react";
import { programs } from "../../mockData";
import { Button, Modal, Container, Row, Col, Form } from "react-bootstrap";

function ViewUni() {
  const [show, setShow] = useState(false);
  const handleShow = () => setShow(true);
  const handleClose = () => setShow(false);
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
          <div className="d-flex justify-content-between align-items-center">
            <h6 className="fw-semibold">
              Polytechnic University of the Philippines
            </h6>
            <Button
              className="rounded-pill fs-7"
              size="sm"
              variant="outline-primary"
            >
              Visit Website
            </Button>
          </div>
          <div className="border border-primary-subtle p-3 rounded d-flex flex-column gap-4">
            <Row>
              <Col className="fw-semibold">Location:</Col>
              <Col>LCA Boulevard, Brgy. Tagapo, City of Santa Rosa, Laguna</Col>
            </Row>
            <Row>
              <Col className="fw-semibold">Base Tuition:</Col>
              <Col>FREE - 1,600</Col>
            </Row>
            <Row>
              <Col className="fw-semibold">Admission Period:</Col>
              <Col>January 5, 2026 - May 30, 2026</Col>
            </Row>
            <Row>
              <Col className="fw-semibold">Contact:</Col>
              <Col>
                <ul>
                  <li>starosa@pup.edu.ph</li>
                  <li>(049) 534-3590</li>
                  <li>https://www.facebook.com/PUPsrcOfficial/</li>
                </ul>
              </Col>
            </Row>
            <Row>
              <Col className="fw-semibold">Admission Requirements:</Col>
              <Col>
                <ul>
                  <li>Form 138</li>
                  <li>Good Moral Certificate</li>
                  <li>Birth Certificate</li>
                </ul>
              </Col>
            </Row>
            <Row>
              <Col className="fw-semibold">Scholarship Availability:</Col>
              <Col>Yes</Col>
            </Row>
          </div>
          <div className="border border-primary-subtle p-3 rounded">
            <Row>
              <Col className="fw-semibold">Programs Offered:</Col>
              <Col>
                <ul>
                  <li>Bachelor of Science in Information Technology</li>
                  <li>Bachelor of Science in Computer Science</li>
                  <li>Bachelor of Science in Information Systems</li>
                </ul>
              </Col>
            </Row>
          </div>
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

function EditUni() {
  const [show, setShow] = useState(false);
  const handleShow = () => setShow(true);
  const handleClose = () => setShow(false);

  const handleSave = () => {
    handleClose();
  };

  return (
    <>
      <Button
        variant="outline-primary"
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

        <Modal.Body className="d-flex flex-column gap-3 px-5 py-3 fs-7">
          <h6 className="fw-semibold">
            Polytechnic University of the Philippines
          </h6>
          <div className="border border-primary-subtle p-2 rounded">
            <Form.Group className="mb-3">
              <Row>
                <Col>
                  <Form.Label>Address</Form.Label>
                </Col>
                <Col>
                  <Form.Control
                    type="text"
                    defaultValue="LCA Boulevard"
                    size="sm"
                  />
                </Col>
              </Row>
            </Form.Group>
            <Form.Group className="mb-3">
              <Row>
                <Col>
                  <Form.Label>Baranggay</Form.Label>
                </Col>
                <Col>
                  <Form.Control type="text" defaultValue="Tagapo" size="sm" />
                </Col>
              </Row>
            </Form.Group>
            <Form.Group className="mb-3">
              <Row>
                <Col>
                  <Form.Label>City</Form.Label>
                </Col>
                <Col>
                  <Form.Control
                    type="text"
                    defaultValue="Santa Rosa"
                    size="sm"
                  />
                </Col>
              </Row>
            </Form.Group>
            <Form.Group className="mb-3">
              <Row>
                <Col>
                  <Form.Label>Province</Form.Label>
                </Col>
                <Col>
                  <Form.Control type="text" defaultValue="Laguna" size="sm" />
                </Col>
              </Row>
            </Form.Group>
            <Row>
              <Col>
                <Form.Label>Base Tuition</Form.Label>
              </Col>
              <Col>
                <Form.Control
                  type="text"
                  defaultValue="FREE - 1,600"
                  size="sm"
                />
              </Col>
            </Row>
            <Form.Group className="mb-3"></Form.Group>

            <Form.Group className="mb-3">
              <Row>
                <Col>
                  <Form.Label>Admission Period</Form.Label>
                </Col>
                <Col>
                  <Form.Control
                    type="text"
                    defaultValue="January 5, 2026 - May 30, 2026"
                    size="sm"
                  />
                </Col>
              </Row>
            </Form.Group>

            <Form.Group className="mb-3">
              <Row>
                <Col>
                  <Form.Label>Website</Form.Label>
                </Col>
                <Col>
                  <Form.Control
                    type="text"
                    defaultValue="https://www.pup.edu.ph/starosa/"
                    size="sm"
                  />
                </Col>
              </Row>
            </Form.Group>

            <Form.Group className="mb-3">
              <Row>
                <Col>
                  <Form.Label>Email</Form.Label>
                </Col>
                <Col>
                  <Form.Control
                    type="text"
                    defaultValue="starosa@pup.edu.ph"
                    size="sm"
                  />
                </Col>
              </Row>
            </Form.Group>

            <Form.Group className="mb-3">
              <Row>
                <Col>
                  <Form.Label>Phone</Form.Label>
                </Col>
                <Col>
                  <Form.Control
                    type="text"
                    defaultValue="(049) 534-3590"
                    size="sm"
                  />
                </Col>
              </Row>
            </Form.Group>

            <Form.Group className="mb-3">
              <Row>
                <Col>
                  <Form.Label>Facebook</Form.Label>
                </Col>
                <Col>
                  <Form.Control
                    type="text"
                    defaultValue="https://www.facebook.com/PUPsrcOfficial/"
                    size="sm"
                  />
                </Col>
              </Row>
            </Form.Group>
            <Form.Group className="mb-3">
              <Row>
                <Col>
                  <Form.Label>Admission Requirements</Form.Label>
                </Col>
                <Col>
                  <Form.Control
                    as="textarea"
                    rows={4}
                    defaultValue={
                      "Form 138\nGood Moral Certificate\nBirth Certificate"
                    }
                    size="sm"
                  />
                </Col>
              </Row>
            </Form.Group>

            <Form.Group className="mb-3">
              <Row>
                <Col>
                  <Form.Label>Scholarship Availability</Form.Label>
                </Col>
                <Col>
                  {" "}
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
                  />{" "}
                </Col>
              </Row>
            </Form.Group>
          </div>

          <div className="border border-primary-subtle p-2 mt-3 rounded">
            <Form.Group className="mb-3">
              <Row>
                <Col>
                  <Form.Label>Programs Offered</Form.Label>
                </Col>

                <Col>
                  {programs.map((program) => (
                    <Form.Check
                      type="checkbox"
                      label={program.name}
                      value="1"
                      size="sm"
                    />
                  ))}
                </Col>
              </Row>
            </Form.Group>
          </div>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="outline-primary" onClick={handleClose}>
            Cancel
          </Button>

          <Button variant="primary" onClick={handleSave}>
            Confirm
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

function DeleteUni() {
  const [show, setShow] = useState(false);

  const handleShow = () => setShow(true);
  const handleClose = () => setShow(false);

  const handleDelete = () => {
    handleClose();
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
