import { useState } from "react";

import { Button, Modal, Container, Row, Col } from "react-bootstrap";

function ViewUni() {
  const [show, setShow] = useState(false);
  const handleShow = () => setShow(true);
  const handleClose = () => setShow(false);
  return (
    <>
      <Button
        variant="outline-primary"
        onClick={handleShow}
        className="table-btn rounded-pill py-0 px-2"
      >
        View
      </Button>

      <Modal centered scrollable show={show} onHide={handleClose} size="lg">
        <Modal.Header closeButton>
          <Modal.Title className="fs-5 text-primary">University Details</Modal.Title>
        </Modal.Header>
        <Modal.Body className="d-flex flex-column gap-2 px-5 py-3 fs-7">
          <h6 className="fw-semibold">
            Polytechnic University of the Philippines
          </h6>
          <div className="d-flex gap-2">
            <Button
              variant="outline-primary"
              className="rounded-pill py-0 px-2"
              size="sm"
            >
              Edit
            </Button>
            <Button variant="outline-danger" className="rounded-pill py-0 px-2" size="sm">
              Delete
            </Button>
          </div>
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

export default ViewUni;
