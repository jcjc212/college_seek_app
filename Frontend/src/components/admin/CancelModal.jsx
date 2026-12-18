import { Button, Modal } from "react-bootstrap";

function CancelModal({
  show,
  onKeepEditing,
  onConfirmCancel,
  title = "Discard Changes?",
  message = "Are you sure you want to cancel? Unsaved changes will be lost.",
  keepEdits = "Keep Editing",
  cancelEdits = "Yes, Cancel",
  variant = "danger",
  busy = false,
}) {
  return (
    <Modal
      centered
      show={show}
      onHide={busy ? undefined : onKeepEditing}
      size="md"
      backdrop="static"
      keyboard={!busy}
      style={{ "--bs-modal-margin": "1rem" }}
    >
      <Modal.Header closeButton={!busy}>
        <Modal.Title className="fs-5  text-primary">{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body className="d-flex flex-column gap-2 fs-7">
        <p>{message}</p>
      </Modal.Body>
      <Modal.Footer>
        <Button
          variant="outline-secondary"
          onClick={onKeepEditing}
          disabled={busy}
        >
          {keepEdits}
        </Button>
        <Button variant="primary" onClick={onConfirmCancel} disabled={busy}>
          {cancelEdits}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default CancelModal;
