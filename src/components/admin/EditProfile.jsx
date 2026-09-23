
import { useState } from "react";
import { Form, Button, Row, Col } from "react-bootstrap";
function EditProfile({adminProfile, setAdminProfile, setIsEditing}) {

    const [name, setName] = useState(adminProfile.fullName);
    const [email, setEmail] = useState(adminProfile.email);
    const [role, setRole] = useState(adminProfile.role);

    const handleSave = () => {
        setAdminProfile({
            ...adminProfile,
            fullName: name,
            email: email,
            role: role
        });
        setIsEditing(false);
    };

    const handleCancel = () => {
        setIsEditing(false);
    }; 
    return (
        <>
         <h4 className = "fs-5 text-start" >Edit Profile</h4>
         <Form className="d-flex flex-column gap-3">
            <Row>
                <Col> Name </Col>
                <Col> 
                    <Form.Control
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />
                </Col>
            </Row>
            <Row>
                <Col> Email Address </Col>
                <Col> 
                    <Form.Control
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </Col>
            </Row>
            <Row>
                <Col> Role </Col>
                <Col> 
                    <Form.Control
                        type="text"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                    />
                </Col>
            </Row>
         </Form>
         <div className = "d-flex justify-content-end gap-2">
                <Button variant="secondary" className = "w-auto text-light" size="sm" onClick={handleCancel}>
                    Cancel
                </Button>
                <Button variant="primary" className = "w-auto text-light" size="sm" onClick={handleSave}>
                    Save
                </Button>
        </div>
        </>
    )
}

export default EditProfile;