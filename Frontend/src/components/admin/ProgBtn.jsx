import { Button, Modal, Form, Row, Col } from "react-bootstrap";
import { useState } from "react";
import { universities } from "../../mockData";
import { Badge } from "react-bootstrap";
import { ViewUni } from "./UniBtn";
import SearchBar from "../common/SearchBar";
import EditCareers from "./EditCareers";

function ViewProg({ program }) {
  const [show, setShow] = useState(false);
  const handleShow = () => setShow(true);
  const handleClose = () => setShow(false);
  const [search, setSearch] = useState("");

  const programUniversities = universities.filter((university) =>
    program.universityIds.includes(university.id),
  );

  const filteredUniversities = programUniversities.filter((university) =>
    university.name.toLowerCase().includes(search.toLowerCase()),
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
          <Modal.Title className="fs-6 fw-medium">Program Details</Modal.Title>
        </Modal.Header>
        <Modal.Body className="d-flex flex-column gap-3 px-4 py-3 fs-7">
          <div className="d-flex gap-2 align-items-center ">
            <h6 className="fw-bold m-0 text-primary">{program.name}</h6>
          </div>

          <div className="border py-2 px-3 rounded d-flex flex-column gap-1">
            <span className="fs-8">Number of Times Recommended</span>
            <span className="fw-bold fs-5 text-primary">
              {program.recommendationCount}
            </span>
          </div>
          <hr className="w-100 my-0 divider-light" />
          <div className="rounded">
            <p className="admin-heading text-primary">Possible Careers</p>
            <div className="d-flex flex-wrap gap-2 mt-2 ">
              {program.careers.map((career) => (
                <Badge
                  key={career}
                  className="rounded fw-normal text-primary rounded-pill fs-8"
                  bg="primary-subtle"
                >
                  {career}
                </Badge>
              ))}
            </div>
          </div>
          <hr className="w-100 my-0 divider-light" />
          <div className="rounded">
            <div className="d-flex flex-md-row flex-column justify-content-between align-items-md-center align-items-start">
              <p className="admin-heading text-primary">
                Universities offering the program
              </p>
              <SearchBar
                search={search}
                setSearch={setSearch}
                placeholder="Search University..."
              />
            </div>
            {filteredUniversities.map((university) => (
              <div
                key={university.id}
                className="p-3 border rounded mt-2 justify-content-between d-flex align-items-center"
              >
                <span>{university.name}</span>
                <ViewUni university={university} />
              </div>
            ))}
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
  const [search, setSearch] = useState("");

  const programUniversities = universities.filter((university) =>
    program.universityIds.includes(university.id),
  );

  const filteredUniversities = universities.filter((university) =>
    university.name.toLowerCase().includes(search.toLowerCase()),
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
          <Modal.Title className="fs-5">Edit Program</Modal.Title>
        </Modal.Header>
        <Modal.Body className="px-4 py-3 fs-7">
          <Form.Group className="mb-2">
            <Row>
              <h6 className="fw-bold text-primary">{program.name}</h6>
            </Row>
          </Form.Group>

          <div className="rounded border px-2 py-3">
            <Form.Group className="mb-3">
              <Row>
                <Col>
                  <Form.Label className="fs-7 fw-bold text-primary">
                    Possible Careers
                  </Form.Label>
                </Col>
              </Row>

              <Row>
                <EditCareers program={program} />
              </Row>
            </Form.Group>
          </div>
          <div className="mt-3 rounded border px-2 py-3">
            <Form.Group className="mb-3">
              <Row>
                <Col className="d-flex flex-md-row flex-column justify-content-between align-items-md-center align-items-start ">
                  <Form.Label className="fs-7 fw-semibold text-primary p-0 m-0">
                    Universities offering the program
                  </Form.Label>
                  <SearchBar
                    search={search}
                    setSearch={setSearch}
                    placeholder="Search University..."
                  />
                </Col>
              </Row>
              <Row>
                <Col>
                  {filteredUniversities.map((university) => (
                    <div
                      className="border rounded p-1 mt-2 d-flex align-items-center"
                      key={university.id}
                    >
                      <Form.Check
                        key={university.id}
                        type="checkbox"
                        label={university.name}
                        value={university.id}
                        className="d-inline-flex align-items-center gap-2 m-0 ls-1"
                        defaultChecked={program.universityIds.includes(
                          university.id,
                        )}
                      ></Form.Check>
                    </div>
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
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export { ViewProg, EditProg };
