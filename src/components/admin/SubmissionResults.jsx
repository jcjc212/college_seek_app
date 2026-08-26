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

        <Modal centered show={show} onHide={handleClose} size ="md">
            <Modal.Header closeButton>
                <Modal.Title>Submission Results</Modal.Title>
            </Modal.Header>
            <Modal.Body className='d-flex flex-column gap-2'>
                <h6 className = "admin-title">BSBA Marketing</h6>
                <div className = "border border-primary-subtle p-2 rounded">
                    <p className="admin-heading">Possible Careers</p>
                <ul>
                    <li>Accountant</li>
                    <li>Actuary</li>
                    <li>Business Consultant</li>
                    <li>Business Manager</li>
                    <li>Chief Executive Officer</li>
                </ul>
                </div>
                <div className = "border border-primary-subtle p-2 rounded" >
                    <p className = "admin-heading">Universities that offer</p>
                <ul>
                    <li>Polytechnic University of the Philippines</li>
                    <li>University of Cabuyao</li>
                    <li>University of Perpetual Help</li>
                    <li>St. Vincent College of Cabuyao</li>
                    <li>Trimex Colleges</li>
                    <li>National University</li>
                </ul>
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

export default SubmissionResults;

