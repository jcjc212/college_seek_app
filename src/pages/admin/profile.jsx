import "../../Admin.css";
import { profileInformation } from "../../mockData";
import { useState } from "react";
import EditProfile from "../../components/admin/EditProfile";
import ViewProfile from "../../components/admin/ViewProfile";
import ChangePassword from "../../components/admin/ChangePassword";
import { Container, Card, Button, Row, Col } from "react-bootstrap";

function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [adminProfile, setAdminProfile] = useState(profileInformation[0]);
  const [changePassword, setChangePassword] = useState(false);
  return (
    <Container className="py-4 px-5 d-flex flex-column gap-4 admin-pages">
      <div className="d-flex gap-1 flex-column">
        <h5 className="d-flex justify-content-start admin-heading m-0">
          Profile
        </h5>
        <p className="d-flex justify-content-start admin-subheading">
          Manage your profile information.
        </p>
      </div>
      <hr className="w-100 my-0 divider" />

      <Card
        className="h-auto fit-content align-self-center"
        style={{ minWidth: "600px" }}
      >
        <Card.Body className="p-3">
          {!isEditing ? (
            <ViewProfile
              setAdminProfile={setAdminProfile}
              adminProfile={adminProfile}
              setIsEditing={setIsEditing}
            />
          ) : (
            <EditProfile
              adminProfile={adminProfile}
              setAdminProfile={setAdminProfile}
              setIsEditing={setIsEditing}
            />
          )}
        </Card.Body>
      </Card>

      <Card
        className="h-auto fit-content align-self-center"
        style={{ minWidth: "600px" }}
      >
        <Card.Body className="p-3">
          {!changePassword ? (
            <>
              <Row>
                <div className="d-flex flex-row justify-content-between align-items-center">
                  <span className="fs-6 fw-bold text-primary">Security</span>
                  <Button
                    variant="transparent"
                    onClick={() => setChangePassword(true)}
                    className="table-btn border-0"
                  >
                    <i className="bi bi-pencil-fill"></i>
                  </Button>
                </div>
              </Row>

              <hr className="my-2 divider-light" />

              <Row className="d-flex gap-2 fs-7 p-2 text-start">
                <Col>Password</Col>
                <Col>{adminProfile.password}</Col>
              </Row>
            </>
          ) : (
            <ChangePassword
              changePassword={changePassword}
              setChangePassword={setChangePassword}
            />
          )}
        </Card.Body>
      </Card>
    </Container>
  );
}

export default ProfilePage;
