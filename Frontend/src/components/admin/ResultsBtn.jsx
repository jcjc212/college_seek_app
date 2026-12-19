import { useState } from "react";
import { Link } from "react-router-dom";
import { Button, Modal } from "react-bootstrap";
import { adminFetch } from "../../utils/api";

function DeleteResult({ resultId, onRefresh }) {
  const [show, setShow] = useState(false);

  const handleShow = () => setShow(true);
  const handleClose = () => setShow(false);

  const handleDelete = async () => {
    try {
      const response = await adminFetch(`/admin/submissions/${resultId}/`, {
        method: "DELETE",
      });
      if (response.ok) {
        onRefresh?.();
        handleClose();
      }
    } catch (error) {
      console.error("Failed to delete result:", error);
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
        <Modal.Header closeButton>
          <Modal.Title className="fs-5 text-primary">Delete Result</Modal.Title>
        </Modal.Header>

        <Modal.Body className="d-flex flex-column gap-2 px-5 py-3 fs-6">
          Are you sure you want to delete this result?
        </Modal.Body>

        <Modal.Footer>
          <Button variant="outline-secondary" onClick={handleClose}>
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

function ResultsBtn({ resultId, onRefresh }) {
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
      <DeleteResult resultId={resultId} onRefresh={onRefresh} />
    </div>
  );
}

export { DeleteResult };
export default ResultsBtn;
