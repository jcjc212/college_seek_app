import { useState } from "react";
import { Form, Button, Row, Col } from "react-bootstrap";

function ChangePassword({changePassword, setChangePassword}) {
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmNewPassword, setConfirmNewPassword] = useState("");

    const handleSave = () => {
        if (newPassword !== confirmNewPassword) {
            alert("New password and confirm password do not match.");
            return;
        }
        // Here you would typically handle the password change logic, e.g., call an API.
        alert("Password changed successfully!");
        setChangePassword(false);
    };

    return (
        <>
        <Form className="d-flex flex-column gap-3">
            <Row>
                <Col> Current Password </Col>
                <Col> 
                    <Form.Control
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                    />
                </Col>
            </Row>
            <Row>
                <Col> New Password </Col>
                <Col> 
                    <Form.Control
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                    />
                </Col>
            </Row>
            <Row>
                <Col> Confirm New Password </Col>
                <Col> 
                    <Form.Control
                        type="password"
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                    />
                </Col>
            </Row>
         </Form>
         <div className = "d-flex justify-content-end gap-2">
                <Button variant="secondary" className = "w-auto text-light" size="sm" onClick={() => setChangePassword(false)}>
                    Cancel
                </Button>
                <Button variant="primary" className = "w-auto text-light" size="sm" onClick={handleSave}>
                    Save
                </Button>
        </div>
        </>
    );
}

export default ChangePassword;  
    