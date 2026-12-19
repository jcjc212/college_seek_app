import { useState } from "react";
import { Link } from "react-router-dom";
import { Button, Modal } from "react-bootstrap";
import { adminFetch } from "../../utils/api";

function DeleteResult({ resultId, onRefresh, onActionSuccess }) {
  const [show, setShow] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleShow = () => setShow(true);
  const handleClose = () => {
    if (!deleting) setShow(false);
  };

  const handleDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      const response = await adminFetch(`/admin/submissions/${resultId}/`, {
        method: "DELETE",
      });
      if (!response.ok) return;

      setShow(false);
      if (onActionSuccess) {
        onActionSuccess("Result deleted successfully.");
      } else {
        onRefresh?.();
      }
    } catch (error) {
      console.error("Failed to delete result:", error);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <Button
        variant="outline-danger"
        onClick={handleShow}
        className="table-btn d-inline-flex align-items-center justify-content-center"
      >
        <i className="bi bi-trash-fill"></i>
      </Button>

      <Modal centered scrollable show={show} onHide={handleClose} size="md">
        <Modal.Header closeButton={!deleting}>
          <Modal.Title className="fs-5 text-primary">Delete Result</Modal.Title>
        </Modal.Header>

        <Modal.Body className="d-flex flex-column gap-2 px-5 py-3 fs-6">
          Are you sure you want to delete this result?
        </Modal.Body>

        <Modal.Footer>
          <Button
            variant="outline-secondary"
            onClick={handleClose}
            disabled={deleting}
          >
            Cancel
          </Button>

          <Button variant="danger" onClick={handleDelete} disabled={deleting}>
            {deleting ? "Deleting..." : "Confirm"}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

function ResultsBtn({ resultId, onRefresh, onActionSuccess }) {
  return (
    <div className="d-inline-flex gap-1 align-items-center">
      <Button
        as={Link}
        to={`/admin/results/${resultId}`}
        variant="outline-primary"
        className="table-btn d-inline-flex align-items-center justify-content-center"
      >
        <i className="bi bi-eye-fill"></i>
      </Button>
      <DeleteResult
        resultId={resultId}
        onRefresh={onRefresh}
        onActionSuccess={onActionSuccess}
      />
    </div>
  );
}

export { DeleteResult };
export default ResultsBtn;
