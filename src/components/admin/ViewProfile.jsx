import { Button, Row, Col } from "react-bootstrap";

function ViewProfile({adminProfile, setIsEditing}) {

    return (
        <>
         <h4 className = "fs-5 text-start" >Profile Information</h4>
         <div className="d-flex flex-column gap-4 text-start">
            <Row>
                <Col> Name </Col>
                <Col> {adminProfile.fullName} </Col>
            </Row>
           
            <Row>
                <Col> Email Address </Col>
                <Col> {adminProfile.email} </Col>
            </Row>
            <Row>
                <Col> Role </Col>
                <Col> {adminProfile.role} </Col>
            </Row>
         </div>
         <div className = "d-flex justify-content-end">
                <Button variant="primary" className = "w-auto text-light" size="sm" onClick={() => setIsEditing(true)}>
                    Edit Profile
                </Button>
        </div>
        </>
    );
}

export default ViewProfile;