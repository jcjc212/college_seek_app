import { Button, Modal, Form, Row, Col } from "react-bootstrap";
import { useState, useMemo } from "react";
import { Badge } from "react-bootstrap";
import { ViewUni } from "./UniBtn";
import SearchBar from "../common/SearchBar";
import { adminFetch } from "../../utils/api";
import CancelModal from "../../components/admin/CancelModal";
import LoadingSpinner from "../../components/common/LoadingSpinner";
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
              <div style={{ width: "100%", maxWidth: "200px" }}>
                <SearchBar
                  search={search}
                  setSearch={setSearch}
                  placeholder="Search..."
                />
              </div>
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

function EditProg({ program, onRefresh, onSuccess }) {
  const [show, setShow] = useState(false);
  const [search, setSearch] = useState("");
  const [allUniversities, setAllUniversities] = useState([]);
  const [careersText, setCareersText] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [loadingUniversities, setLoadingUniversities] = useState(false);
  const [universitiesError, setUniversitiesError] = useState(null);
  const [initialSnapshot, setInitialSnapshot] = useState({
    career: "",
    universityIds: [],
  });
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [saving, setSaving] = useState(false);

  const toLines = (text) =>
    (text || "")
      .split(/[\n,]/)
      .map((c) => c.trim())
      .filter(Boolean);

  const handleShow = () => {
    const formattedCareers = toLines(program.career).join("\n");
    const initialIds = (program.universities || []).map((u) => u.id);
    setCareersText(formattedCareers);
    setSelectedIds(initialIds);
    setInitialSnapshot({
      career: formattedCareers,
      universityIds: [...initialIds].sort((a, b) => a - b),
    });
    setSearch("");
    setShowCancelConfirm(false);
    setUniversitiesError(null);
    setLoadingUniversities(true);
    setShow(true);

    adminFetch("/admin/universities/?page_size=200")
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Request failed (${res.status})`);
        }
        return res.json();
      })
      .then((data) => {
        const rows = Array.isArray(data?.results)
          ? data.results
          : Array.isArray(data)
            ? data
            : [];
        setAllUniversities(rows);
      })
      .catch((err) => {
        console.error("Failed to load universities:", err);
        setUniversitiesError("Could not load universities.");
      })
      .finally(() => setLoadingUniversities(false));
  };

  const isDirty = useMemo(() => {
    const currentCareer = toLines(careersText).join("\n");
    const currentIds = [...selectedIds].sort((a, b) => a - b);
    return (
      currentCareer !== initialSnapshot.career ||
      JSON.stringify(currentIds) !==
        JSON.stringify(initialSnapshot.universityIds)
    );
  }, [careersText, selectedIds, initialSnapshot]);

  const forceClose = () => {
    setShowCancelConfirm(false);
    setShow(false);
  };

  const handleRequestClose = () => {
    if (saving) return;
    if (isDirty) {
      setShowCancelConfirm(true);
    } else {
      forceClose();
    }
  };

  const toggleUniversity = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleSave = async () => {
    const career = toLines(careersText).join("\n");
    setSaving(true);
    try {
      const res = await adminFetch(`/admin/programs/${program.id}/`, {
        method: "PATCH",
        body: JSON.stringify({ career, university_ids: selectedIds }),
      });
      if (res.ok) {
        if (onSuccess) {
          onSuccess("Program updated successfully.");
        } else {
          onRefresh?.();
        }
        forceClose();
      }
    } catch (error) {
      console.error("Failed to update program:", error);
      alert("Could not reach the server.");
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
        onClick={handleShow}
        className="table-btn"
      >
        <i className="bi bi-pencil-fill"></i>
      </Button>

      <Modal
        centered
        scrollable
        show={show}
        onHide={handleRequestClose}
        backdrop="static"
        keyboard={!saving}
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
              disabled={saving}
            />
          </div>

          <div className="mt-3 rounded border px-2 py-3">
            <div className="d-flex flex-md-row flex-column justify-content-between align-items-md-center align-items-start mb-2">
              <Form.Label className="fs-7 fw-semibold text-primary p-0 m-0">
                Universities offering the program
              </Form.Label>
              <div style={{ width: "100%", maxWidth: "200px" }}>
                <SearchBar
                  search={search}
                  setSearch={setSearch}
                  placeholder="Search..."
                />
              </div>
            </div>
            {loadingUniversities ? (
              <div className="py-4">
                <LoadingSpinner
                  message="Loading universities..."
                  fullScreen={false}
                />
              </div>
            ) : universitiesError ? (
              <p className="text-danger fs-7 my-2">{universitiesError}</p>
            ) : filteredUniversities.length === 0 ? (
              <p className="text-muted fs-7 my-2">No universities found.</p>
            ) : (
              filteredUniversities.map((university) => (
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
                    disabled={saving}
                  />
                </div>
              ))
            )}
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="outline-primary"
            onClick={handleRequestClose}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSave}
            className="text-white"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </Modal.Footer>
      </Modal>

      <CancelModal
        show={showCancelConfirm}
        busy={saving}
        onKeepEditing={() => setShowCancelConfirm(false)}
        onConfirmCancel={forceClose}
        title="Discard program changes?"
        message={`Are you sure you want to cancel? Unsaved changes to ${program.name} will be lost.`}
        keepEdits="Keep Editing"
        cancelEdits="Discard Changes"
      />
    </>
  );
}

export { ViewProg, EditProg };
