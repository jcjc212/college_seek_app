import { useState } from "react";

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
          <h6 className="fw-semibold">
            Polytechnic University of the Philippines
          </h6>
          <div className="border border-primary-subtle p-2 rounded d-flex flex-column gap-2">
            <Row>
              <Col>Location:</Col>
              <Col>LCA Boulevard, Brgy. Tagapo, City of Santa Rosa, Laguna</Col>
            </Row>
            <Row>
              <Col>Base Tuition:</Col>
              <Col>FREE - 1,600</Col>
            </Row>
            <Row>
              <Col>Admission Period:</Col>
              <Col>January 5, 2026 - May 30, 2026</Col>
            </Row>
            <Row>
              <Col>Admission Requirements:</Col>
              <Col>
                <ul>
                  <li>Form 138</li>
                  <li>Good Moral Certificate</li>
                  <li>Birth Certificate</li>
                </ul>
              </Col>
            </Row>
            <Row>
              <Col>Scholarship Availability:</Col>
              <Col>Yes</Col>
            </Row>
          </div>
          <div className="border border-primary-subtle p-2 rounded">
            <Row>
              <Col>Programs Offered:</Col>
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

      <Modal centered scrollable show={show} onHide={handleClose} size="lg">
        <Modal.Header closeButton>
          <Modal.Title className="fs-5 text-primary">
            Edit University
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="d-flex flex-column gap-3 px-5 py-3">
          <h6 className="fw-semibold">
            Polytechnic University of the Philippines
          </h6>

          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Location</Form.Label>
              <Form.Control
                type="text"
                defaultValue="LCA Boulevard, Brgy. Tagapo, City of Santa Rosa, Laguna"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Base Tuition</Form.Label>
              <Form.Control type="text" defaultValue="FREE - 1,600" />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Admission Period</Form.Label>
              <Form.Control
                type="text"
                defaultValue="January 5, 2026 - May 30, 2026"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Admission Requirements</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                defaultValue={
                  "Form 138\nGood Moral Certificate\nBirth Certificate"
                }
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Scholarship Availability</Form.Label>
              <Form.Select defaultValue="Yes">
                <option>Yes</option>
                <option>No</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Row>
                <Col>
                  <Form.Label>Programs Offered</Form.Label>
                </Col>

                <Col>
                  <Form.Check
                    type="checkbox"
                    label="BS Information Technology"
                    value="1"
                  />

                  <Form.Check
                    type="checkbox"
                    label="BS Computer Science"
                    value="2"
                  />

                  <Form.Check
                    type="checkbox"
                    label="BS Business Administration - Marketing"
                    value="3"
                  />

                  <Form.Check
                    type="checkbox"
                    label="BS Multimedia Arts"
                    value="4"
                  />

                  <Form.Check type="checkbox" label="BS Nursing" value="5" />
                </Col>
              </Row>
            </Form.Group>
          </Form>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary-outline" onClick={handleClose}>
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
          <Button variant="secondary" onClick={handleClose}>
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
