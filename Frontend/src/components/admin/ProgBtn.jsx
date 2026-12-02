import { Button, Modal, Form, Row, Col } from "react-bootstrap";
import { useState } from "react";
import { Badge } from "react-bootstrap";
import { ViewUni } from "./UniBtn";
import SearchBar from "../common/SearchBar";
import { adminFetch } from "../../utils/api";

function ViewProg({ program }) {
  const [show, setShow] = useState(false);
  const handleShow = () => setShow(true);
  const handleClose = () => setShow(false);
  const [search, setSearch] = useState("");

  const filteredUniversities = (program.universities || []).filter(
    (university) =>
      university.name.toLowerCase().includes(search.toLowerCase()),
  );

  const careers = (program.career || "")
    .split(/[\n,]/)
    .map((c) => c.trim())
    .filter(Boolean);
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

          <hr className="w-100 my-0 divider-light" />
          <div className="rounded">
            <p className="admin-heading text-primary">Possible Careers</p>
            <div className="d-flex flex-wrap gap-2 mt-2 ">
              {careers.map((career) => (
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

function EditProg({ program, onRefresh }) {
  const [show, setShow] = useState(false);
  const [search, setSearch] = useState("");
  const [allUniversities, setAllUniversities] = useState([]);
  const [careersText, setCareersText] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);

  const toLines = (text) =>
    (text || "")
      .split(/[\n,]/)
      .map((c) => c.trim())
      .filter(Boolean);

  const handleShow = () => {
    setCareersText(toLines(program.career).join("\n"));
    setSelectedIds((program.universities || []).map((u) => u.id));
    setSearch("");
    setShow(true);
    adminFetch("/api/admin/universities/")
      .then((res) => res.json())
      .then((data) => setAllUniversities(data));

    const handleClose = () => setShow(false);

    const toggleUniversity = (id) => {
      setSelectedIds((prev) =>
        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
      );
    };

    const handleSave = async () => {
      const career = toLines(careersText).join("\n");
      try {
        const res = await adminFetch(`/api/admin/programs/${program.id}/`, {
          method: "PATCH",
          body: JSON.stringify({ career, university_ids: selectedIds }),
        });
        if (res.ok) {
          onRefresh();
          handleClose();
        } else {
          const errors = await res.json();
          alert("Could not save:\n" + JSON.stringify(errors, null, 2));
        }
      } catch (error) {
        console.error("Failed to update program:", error);
        alert("Could not reach the server.");
      }
    };

    const filteredUniversities = allUniversities.filter((university) =>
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
            <h6 className="fw-bold text-primary mb-3">{program.name}</h6>

            <div className="rounded border px-2 py-3">
              <Form.Label className="fs-7 fw-bold text-primary">
                Possible Careers (one per line)
              </Form.Label>
              <Form.Control
                as="textarea"
                rows={5}
                size="sm"
                value={careersText}
                onChange={(e) => setCareersText(e.target.value)}
              />
            </div>

            <div className="mt-3 rounded border px-2 py-3">
              <div className="d-flex flex-md-row flex-column justify-content-between align-items-md-center align-items-start mb-2">
                <Form.Label className="fs-7 fw-semibold text-primary p-0 m-0">
                  Universities offering the program
                </Form.Label>
                <SearchBar
                  search={search}
                  setSearch={setSearch}
                  placeholder="Search University..."
                />
              </div>
              {filteredUniversities.map((university) => (
                <div
                  className="border rounded p-1 mt-2 d-flex align-items-center"
                  key={university.id}
                >
                  <Form.Check
                    type="checkbox"
                    label={university.name}
                    className="d-inline-flex align-items-center gap-2 m-0"
                    checked={selectedIds.includes(university.id)}
                    onChange={() => toggleUniversity(university.id)}
                  />
                </div>
              ))}
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-primary" onClick={handleClose}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleSave}
              className="text-white"
            >
              Save Changes
            </Button>
          </Modal.Footer>
        </Modal>
      </>
    );
  };
}

export { ViewProg, EditProg };
