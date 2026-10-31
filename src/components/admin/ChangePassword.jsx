import { useState } from "react";
import { Form, Button, Row, Col } from "react-bootstrap";

function ChangePassword({ changePassword, setChangePassword }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  const handleSave = () => {
    if (newPassword !== confirmNewPassword) {
      alert("New password and confirm password do not match.");
      return;
    }
    setChangePassword(false);
  };

  return (
    <>
      <Row>
        <div className="d-flex flex-row justify-content-between align-items-center">
          <span className="fs-6 fw-bold text-primary">Security</span>
        </div>
      </Row>

      <hr className="my-2 divider-light" />
      <Form className="d-flex flex-column gap-3 fs-7 text-start p-2 mb-2">
        <Row>
          <Col xs={12} md={4} className="fw-bold">
            {" "}
            Current Password{" "}
          </Col>
          <Col>
            <Form.Control
              type="password"
              value={currentPassword}
              className="fs-7"
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </Col>
        </Row>
        <Row>
          <Col xs={12} md={4} className="fw-bold">
            {" "}
            New Password{" "}
          </Col>
          <Col>
            <Form.Control
              type="password"
              value={newPassword}
              className="fs-7"
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </Col>
        </Row>
        <Row>
          <Col xs={12} md={4} className="fw-bold">
            {" "}
            Confirm New Password{" "}
          </Col>
          <Col>
            <Form.Control
              type="password"
              value={confirmNewPassword}
              className="fs-7"
              onChange={(e) => setConfirmNewPassword(e.target.value)}
            />
          </Col>
        </Row>
      </Form>
      <div className="d-flex justify-content-end gap-2">
        <Button
          variant="outline-primary"
          className="w-auto text-light"
          size="sm"
          onClick={() => setChangePassword(false)}
        >
          Cancel
        </Button>
        <Button
          variant="primary"
          className="w-auto text-light"
          size="sm"
          onClick={handleSave}
        >
          Save
        </Button>
      </div>
    </>
  );
}

export default ChangePassword;
