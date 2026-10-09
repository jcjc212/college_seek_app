import { Button, Modal, Form, Row, Col } from "react-bootstrap";
import { useState } from "react";
import { universities } from "../../mockData";

function ViewProg({ program }) {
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
          <h6 className="fw-semibold">{program.name}</h6>
          <div className="border border-primary-subtle p-2 rounded">
            Times Recommended : {program.recommendationCount}
          </div>
          <div className="border border-primary-subtle p-2 rounded">
            <p className="admin-heading">Possible Careers</p>
            <ul>
              {program.careers.map((career) => (
                <li>{career}</li>
              ))}
            </ul>
          </div>
          <div className="border border-primary-subtle p-2 rounded">
            <p className="admin-heading">Universities that offer</p>
            <ul>
              {program.universityIds.map((id) => {
                const university = universities.find((u) => u.id === id);
                return <li>{university.name}</li>;
              })}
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

function EditProg({ program }) {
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
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title className="fs-5 text-primary">Edit Program</Modal.Title>
        </Modal.Header>

        <Modal.Body className="px-5 py-3 fs-7">
          <Form.Group className="mb-2">
            <Row>
              <h6 className="fw-semibold">{program.name}</h6>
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
                    defaultValue={program.careers?.join("\n")}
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
                  {universities.map((university) => (
                    <Form.Check
                      key={university.id}
                      type="checkbox"
                      label={university.name}
                      value={university.id}
                      defaultChecked={program.universityIds.includes(
                        university.id,
                      )}
                    ></Form.Check>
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

export { ViewProg, EditProg };
