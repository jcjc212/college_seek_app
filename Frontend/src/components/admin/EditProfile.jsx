import { useState } from "react";
import { Form, Button, Row, Col } from "react-bootstrap";
function EditProfile({ adminProfile, setAdminProfile, setIsEditing }) {
  const [name, setName] = useState(adminProfile.fullName);
  const [email, setEmail] = useState(adminProfile.email);
  const [role, setRole] = useState(adminProfile.role);

  const handleSave = () => {
    setAdminProfile({
      ...adminProfile,
      fullName: name,
      email: email,
      role: role,
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };
  return (
    <>
      <Row>
        <div className="d-flex flex-row justify-content-between align-items-center">
          <span className="fs-6 fw-bold text-primary">
            Personal Information
          </span>
        </div>
      </Row>
      <hr className="my-2 divider-light" />
      <Form className="d-flex flex-column gap-3 mb-3 text-start fs-7 p-2">
        <Row>
          <Col xs={12} md={4} className="fw-bold">
            {" "}
            Name{" "}
          </Col>
          <Col>
            <Form.Control
              type="text"
              value={name}
              className="fs-7"
              onChange={(e) => setName(e.target.value)}
            />
          </Col>
        </Row>
        <Row>
          <Col xs={12} md={4} className="fw-bold">
            {" "}
            Email Address{" "}
          </Col>
          <Col>
            <Form.Control
              type="email"
              value={email}
              className="fs-7"
              onChange={(e) => setEmail(e.target.value)}
            />
          </Col>
        </Row>
        <Row>
          <Col xs={12} md={4} className="fw-bold">
            {" "}
            Role{" "}
          </Col>
          <Col>
            <Form.Control
              type="text"
              value={role}
              className="fs-7"
              onChange={(e) => setRole(e.target.value)}
            />
          </Col>
        </Row>
      </Form>
      <div className="d-flex justify-content-end gap-2">
        <Button
          variant="outline-primary"
          className="w-auto text-light"
          size="sm"
          onClick={handleCancel}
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

export default EditProfile;
