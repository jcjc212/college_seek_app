import { Modal, Button } from "react-bootstrap";
import { useState } from "react";

export function RealisticModal() {
    const [show, setShow] = useState(false);
    const handleShow = () => setShow(true);
    const handleClose = () => setShow(false);

    return(
        <>
            <Button 
                className="holland border bg-secondary rounded-3 d-inline-flex align-items-center justify-content-center"
                onClick={handleShow}>
                R
            </Button>
            <Modal centered scrollable show={show} onHide={handleClose} size="md">
                <Modal.Header closeButton>
                    <Modal.Title className="fs-5 text-primary">
                        Realistic
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="d-flex flex-column gap-2 px-5 py-3 fs-7">
                     <div>
                        <p className = "fst-italic">Realistic careers involve working with hands, tools, and machines. Realistic activities often deal with plants, animals, and real-world materials like wood, tools, and machinery. Many of the careers involve practical problems and solutions, and occasionally working outdoors. </p>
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

export function InvestigativeModal() {
    const [show, setShow] = useState(false);
    const handleShow = () => setShow(true);
    const handleClose = () => setShow(false);

    return(
        <>
            <Button 
                className="holland border bg-secondary rounded-3 d-inline-flex align-items-center justify-content-center" 
                onClick={handleShow}>
                I
            </Button>
            <Modal centered scrollable show={show} onHide={handleClose} size="md">
                <Modal.Header closeButton>
                    <Modal.Title className="fs-5 text-primary">
                        Investigative
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="d-flex flex-column gap-2 px-5 py-3 fs-7">
                     <div>
                        <p className = "fst-italic">Investigative careers involve working with ideas, and scientific and research pursuits. Investigative activities often require an extensive amount of thinking. These careers can involve searching for facts and figuring out problems mentally.</p>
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

export function ArtisticModal() {
    const [show, setShow] = useState(false);
    const handleShow = () => setShow(true);
    const handleClose = () => setShow(false);

    return(
        <>
            <Button 
            className="holland border bg-secondary rounded-3 d-inline-flex align-items-center justify-content-center"
            onClick={handleShow}>
                A
            </Button>
            <Modal centered scrollable show={show} onHide={handleClose} size="md">
                <Modal.Header closeButton>
                    <Modal.Title className="fs-5 text-primary">
                        Artistic
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="d-flex flex-column gap-2 px-5 py-3 fs-7">
                     <div>
                        <p className = "fst-italic">Artistic careers involve self-expression and creativity and are typically associated with the performing, written, and visual arts. Artistic activities often require working with forms, designs and patterns, and the work can be done without following a clear set of rules.</p>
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

export function SocialModal() {
    const [show, setShow] = useState(false);
    const handleShow = () => setShow(true);
    const handleClose = () => setShow(false);

    return(
        <>
            <Button 
            className="holland border bg-secondary rounded-3 d-inline-flex align-items-center justify-content-center"
            onClick={handleShow}>
                S
            </Button>
            <Modal centered scrollable show={show} onHide={handleClose} size="md">
                <Modal.Header closeButton>
                    <Modal.Title className="fs-5 text-primary">
                        Social
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="d-flex flex-column gap-2 px-5 py-3 fs-7">
                     <div>
                        <p className = "fst-italic">Social careers involve helping, nurturing, and teaching other people. These careers often require assisting or providing service to others.</p>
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

export function EnterprisingModal() {
    const [show, setShow] = useState(false);
    const handleShow = () => setShow(true);
    const handleClose = () => setShow(false);

    return(
        <>
            <Button 
            className="holland border bg-secondary rounded-3 d-inline-flex align-items-center justify-content-center"
            onClick={handleShow}>
                E
            </Button>
            <Modal centered scrollable show={show} onHide={handleClose} size="md">
                <Modal.Header closeButton>
                    <Modal.Title className="fs-5 text-primary">
                        Enterprising
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="d-flex flex-column gap-2 px-5 py-3 fs-7">
                     <div>
                        <p className = "fst-italic">Enterprising careers involve selling, managing, and social influence typically in a business context. Enterprising activities often require supervising people, leading projects, and making decisions.</p>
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

export function ConventionalModal() {
    const [show, setShow] = useState(false);
    const handleShow = () => setShow(true);
    const handleClose = () => setShow(false);

    return(
        <>
            <Button 
            className="holland border bg-secondary rounded-3 d-inline-flex align-items-center justify-content-center"
            onClick={handleShow}>
                C
            </Button>
            <Modal centered scrollable show={show} onHide={handleClose} size="md">
                <Modal.Header closeButton>
                    <Modal.Title className="fs-5 text-primary">
                        Conventional
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="d-flex flex-column gap-2 px-5 py-3 fs-7">
                     <div>
                        <p className = "fst-italic">Conventional careers involve the ordered and systematic manipulation of data with clear standards, typically, in a business setting. Conventional activities typically require following set rules with an attention to detail. </p>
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

