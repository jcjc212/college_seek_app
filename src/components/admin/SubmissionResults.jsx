import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import { useState } from 'react';

function SubmissionResults() {
  const [show, setShow] = useState(false);
   const handleShow = () => setShow(true);
   const handleClose = () => setShow(false);
    return (
    <>
        <Button variant ="outline-primary" onClick={handleShow} className = "table-btn rounded-pill py-0 px-2">
            See Results
        </Button>

        <Modal centered show={show} onHide={handleClose}>
            <Modal.Header closeButton>
                <Modal.Title>Submission Results</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                body bodi badi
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

export default SubmissionResults;

