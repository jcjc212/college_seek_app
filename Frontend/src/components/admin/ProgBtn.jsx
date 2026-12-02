import { Button, Modal, Form, Row, Col, Badge } from "react-bootstrap";
import { useState, useEffect } from "react";
import { ViewUni } from "./UniBtn";
import SearchBar from "../common/SearchBar";
import EditCareers from "./EditCareers";
import { adminFetch } from "../../utils/api";

const parseCareers = (careerStr) =>
  (careerStr || "")
    .split(/[\n,]/)
    .map((c) => c.trim())
    .filter(Boolean);

function ViewProg({ program }) {
  const [show, setShow] = useState(false);
  const handleShow = () => setShow(true);
  const handleClose = () => setShow(false);
  const [search, setSearch] = useState("");

  const filteredUniversities = (program.universities || []).filter(
    (university) =>
      university.name.toLowerCase().includes(search.toLowerCase()),
  );

  const careers = parseCareers(program.career);

  return (
    <>
      <Button
        variant="outline-primary"
        onClick={handleShow}
        className="table-btn"
      >
        <i className="bi bi-eye-fill"></i>
      </Button>

      <Modal centered scrollable show={show} onHide={handleClose} size="lg">
        <Modal.Header closeButton>
          <Modal.Title className="fs-6 fw-medium">Program Details</Modal.Title>
        </Modal.Header>
        <Modal.Body className="d-flex flex-column gap-3 px-4 py-3 fs-7">
          <div className="d-flex gap-2 align-items-center ">
            <h6 className="fw-bold m-0 text-primary">{program.name}</h6>
          </div>

          <hr className="w-100 my-0 divider-light" />
          <div className="rounded">
            <p className="admin-heading text-primary">Possible Careers</p>
            <div className="d-flex flex-wrap gap-2 mt-2 ">
              {careers.length === 0 ? (
                <span className="text-muted">No careers listed.</span>
              ) : (
                careers.map((career) => (
                  <Badge
                    key={career}
                    className="rounded fw-normal text-primary rounded-pill fs-8"
                    bg="primary-subtle"
                  >
                    {career}
                  </Badge>
                ))
              )}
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

function EditProg({ program, onRefresh }) {
  const [show, setShow] = useState(false);
  const [search, setSearch] = useState("");
  const [allUniversities, setAllUniversities] = useState([]);
  const [careers, setCareers] = useState(() => parseCareers(program.career));
  const [selectedUniIds, setSelectedUniIds] = useState(() =>
    (program.universities || []).map((u) => u.id),
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!show) return;
    setCareers(parseCareers(program.career));
    setSelectedUniIds((program.universities || []).map((u) => u.id));
    setError("");

    adminFetch("/api/admin/universities/")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setAllUniversities(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, [show, program]);

  const toggleUniversity = (id) => {
    setSelectedUniIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      const cleanedCareers = careers.map((c) => c.trim()).filter(Boolean);
      const res = await adminFetch(`/api/admin/programs/${program.id}/`, {
        method: "PATCH",
        body: JSON.stringify({
          career: cleanedCareers.join(", "),
          university_ids: selectedUniIds,
        }),
      });
      if (!res.ok) {
        throw new Error(`Failed to save (${res.status})`);
      }
      setShow(false);
      if (onRefresh) onRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const filteredUniversities = allUniversities.filter((university) =>
    university.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <>
      <Button
        variant="outline-warning"
        onClick={() => setShow(true)}
        className="table-btn"
      >
        <i className="bi bi-pencil-fill"></i>
      </Button>

      <Modal
        centered
        scrollable
        show={show}
        onHide={() => setShow(false)}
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
                <EditCareers careers={careers} setCareers={setCareers} />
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
                        type="checkbox"
                        label={university.name}
                        checked={selectedUniIds.includes(university.id)}
                        onChange={() => toggleUniversity(university.id)}
                        className="d-inline-flex align-items-center gap-2 m-0 ls-1"
                      />
                    </div>
                  ))}
                </Col>
              </Row>
            </Form.Group>
          </div>
          {error && <p className="text-danger fs-7 mt-2 mb-0">{error}</p>}
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="outline-primary"
            onClick={() => setShow(false)}
            disabled={saving}
          >
            Cancel
          </Button>

          <Button
            variant="primary"
            onClick={handleSave}
            disabled={saving}
            className="text-white"
          >
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export { ViewProg, EditProg };
