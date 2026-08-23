import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import { useState } from 'react';

function AddUniversity() {
  const [show, setShow] = useState(false);
   const handleShow = () => setShow(true);
   const handleClose = () => setShow(false);
    return (
    <>
        <Button variant ="primary" size="sm" onClick={handleShow} className = "text-white d-inline-flex align-items-center gap-2">
            <i className="bi bi-plus-circle"></i>
            Add University
        </Button>

        <Modal centered show={show} onHide={handleClose} backdrop="static">
            <Modal.Header closeButton>
                <Modal.Title>Add University</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                body bodi badi
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={handleClose}>
                Cancel
                </Button>

                <Button variant ="primary" onClick={handleClose} className = "text-white">
                    Save
                </Button>
            </Modal.Footer>
        </Modal>
    </>
   
  );
}

export default AddUniversity;

