import { Button, Modal } from "react-bootstrap";

function LogoutModal({ show, handleClose, handleLogout }) {
    return (
        <Modal centered show={show} onHide={handleClose} size="md">
            <Modal.Header closeButton>
                <Modal.Title className="fs-5  text-primary">Confirm Logout</Modal.Title>
            </Modal.Header>
            <Modal.Body className='d-flex flex-column gap-2 fs-7'>
                <p>Are you sure you want to logout?</p>
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={handleClose}>
                    Cancel
                </Button>
                <Button variant="primary" onClick={handleLogout}>
                    Logout
                </Button>
            </Modal.Footer>
        </Modal>
    );
}

export default LogoutModal;