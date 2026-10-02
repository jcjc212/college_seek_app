import { useState } from "react";
import { Button, Modal, Form, Row, Col } from "react-bootstrap";
import "../../Admin.css";
import { programs } from "../../mockData";

function AddUni() {
  const [show, setShow] = useState(false);
  const handleShow = () => setShow(true);
  const handleClose = () => setShow(false);
  return (
    <>
      <Button
        variant="primary"
        size="sm"
        onClick={handleShow}
        className="text-white d-inline-flex align-items-center gap-2"
      >
        <i className="bi bi-plus-circle"></i>
        Add University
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
        <Modal.Body className="px-5 py-3 fs-7">
          <Form.Group className="mb-3">
            <Row>
              <Col>
                <Form.Label>University Name</Form.Label>
              </Col>
              <Col>
                <Form.Control
                  type="text"
                  placeholder="Enter university name"
                  size="sm"
                />
              </Col>
            </Row>
          </Form.Group>
          <div className="border border-primary-subtle p-2 rounded">
            <Form.Group className="mb-3">
              <Row>
                <Col>
                  <Form.Label>Address</Form.Label>
                </Col>
                <Col>
                  <Form.Control
                    type="text"
                    placeholder="Enter address"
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
                  <Form.Control
                    type="text"
                    placeholder="Enter baranggay"
                    size="sm"
                  />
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
                    placeholder="Enter city"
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
                  <Form.Control
                    type="text"
                    placeholder="Enter province"
                    size="sm"
                  />
                </Col>
              </Row>
            </Form.Group>

            <Form.Group className="mb-3">
              <Row>
                <Col>
                  <Form.Label>Min. Tuition Fee</Form.Label>
                </Col>
                <Col>
                  <Form.Control
                    type="text"
                    placeholder="Enter min tuition fee"
                    size="sm"
                  />
                </Col>
              </Row>
            </Form.Group>

            <Form.Group className="mb-3">
              <Row>
                <Col>
                  <Form.Label>Max. Tuition Fee</Form.Label>
                </Col>
                <Col>
                  <Form.Control
                    type="text"
                    placeholder="Enter max tuition fee"
                    size="sm"
                  />
                </Col>
              </Row>
            </Form.Group>

            <Form.Group className="mb-3">
              <Row>
                <Col>
                  <Form.Label>Admission Period</Form.Label>
                </Col>
                <Col>
                  <Form.Control
                    type="text"
                    placeholder="Enter admission period"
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
                    placeholder="Enter website link"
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
                    placeholder="Enter email"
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
                    placeholder="Enter phone number"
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
                    placeholder="Enter Facebook link"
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
                    type="text"
                    placeholder="Enter admission requirements"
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
                  />
                  <Form.Check
                    inline
                    type="radio"
                    label="No"
                    name="scholarship"
                    value="false"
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

export default AddUni;
