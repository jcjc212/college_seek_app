import { Button, Modal, Form, Row, Col } from "react-bootstrap";
import { useState } from "react";

function ViewProg() {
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

      <Modal centered scrollable show={show} onHide={handleClose} size="md">
        <Modal.Header closeButton>
          <Modal.Title className="fs-5 text-primary">
            Program Details
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="d-flex flex-column gap-2 px-5 py-3 fs-7">
          <h6 className="fw-semibold">BSBA Marketing</h6>
          <div className="border border-primary-subtle p-2 rounded">
            <p className="admin-heading">Possible Careers</p>
            <ul>
              <li>Accountant</li>
              <li>Actuary</li>
              <li>Business Consultant</li>
              <li>Business Manager</li>
              <li>Chief Executive Officer</li>
            </ul>
          </div>
          <div className="border border-primary-subtle p-2 rounded">
            <p className="admin-heading">Universities that offer</p>
            <ul>
              <li>Polytechnic University of the Philippines</li>
              <li>University of Cabuyao</li>
              <li>University of Perpetual Help</li>
              <li>St. Vincent College of Cabuyao</li>
              <li>Trimex Colleges</li>
              <li>National University</li>
            </ul>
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

function EditProg() {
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
        <i className="bi bi-pencil-fill"></i>
      </Button>

      <Modal
        centered
        scrollable
        show={show}
        onHide={handleClose}
        backdrop="static"
        size="md"
      >
        <Modal.Header closeButton>
          <Modal.Title className="fs-5 text-primary">Edit Program</Modal.Title>
        </Modal.Header>

        <Modal.Body className="px-5 py-3 fs-7">
          <Form.Group className="mb-3">
            <Row>
              <Col>
                <Form.Label>Program Name</Form.Label>
              </Col>
              <Col>
                <Form.Control
                  type="text"
                  defaultValue="BSBA Marketing"
                  size="sm"
                />
              </Col>
            </Row>
          </Form.Group>

          <div className="border border-primary-subtle p-2 rounded">
            <Form.Group className="mb-3">
              <Row>
                <Col>
                  <Form.Label>Possible Careers</Form.Label>
                </Col>

                <Col>
                  <Form.Control
                    as="textarea"
                    rows={5}
                    defaultValue={
                      "Accountant\nActuary\nBusiness Consultant\nBusiness Manager\nChief Executive Officer"
                    }
                    size="sm"
                  />
                </Col>
              </Row>
            </Form.Group>
          </div>

          <div className="border border-primary-subtle p-2 mt-3 rounded">
            <Form.Group className="mb-3">
              <Row>
                <Col>
                  <Form.Label>Universities that offer</Form.Label>
                </Col>

                <Col>
                  <Form.Check
                    type="checkbox"
                    label="Polytechnic University of the Philippines"
                    value="1"
                    defaultChecked
                  />

                  <Form.Check
                    type="checkbox"
                    label="University of Cabuyao"
                    value="2"
                    defaultChecked
                  />

                  <Form.Check
                    type="checkbox"
                    label="University of Perpetual Help"
                    value="3"
                    defaultChecked
                  />

                  <Form.Check
                    type="checkbox"
                    label="St. Vincent College of Cabuyao"
                    value="4"
                    defaultChecked
                  />

                  <Form.Check
                    type="checkbox"
                    label="Trimex Colleges"
                    value="5"
                    defaultChecked
                  />

                  <Form.Check
                    type="checkbox"
                    label="National University"
                    value="6"
                    defaultChecked
                  />
                </Col>
              </Row>
            </Form.Group>
          </div>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Cancel
          </Button>

          <Button
            variant="primary"
            onClick={handleClose}
            className="text-white"
          >
            Save
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export { ViewProg, EditProg };
