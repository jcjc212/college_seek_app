import { Button, Row, Col } from "react-bootstrap";

function ViewProfile({ adminProfile, setIsEditing }) {
  const fields = [
    ["Name", adminProfile.full_name],
    ["Username", adminProfile.username || "Not set"],
    ["Email Address", adminProfile.email || "Not set"],
    ["Role", adminProfile.role],
  ];

  return (
    <>
      <Row>
        <div className="d-flex flex-row justify-content-between align-items-center">
          <span className="fs-6 fw-bold text-primary">
            Personal Information
          </span>
          <Button
            variant="transparent"
            onClick={() => setIsEditing(true)}
            className="table-btn border-0"
          >
            <i className="bi bi-pencil-fill"></i>
          </Button>
        </div>
      </Row>
      <hr className="my-2 divider-light" />

      <div className="d-flex flex-column gap-4 fs-7 text-start p-2">
        {fields.map(([label, value]) => (
          <Row key={label}>
            <Col xs={12} md={4} className="fw-bold">
              {label}
            </Col>
            <Col>{value}</Col>
          </Row>
        ))}
      </div>
    </>
  );
}

export default ViewProfile;
