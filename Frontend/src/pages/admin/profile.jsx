import "../../admin.css";
import { useState, useEffect } from "react";
import { Container, Card, Button, Row, Col } from "react-bootstrap";
import { adminFetch } from "../../utils/api";
import EditProfile from "../../components/admin/EditProfile";
import ViewProfile from "../../components/admin/ViewProfile";
import ChangePassword from "../../components/admin/ChangePassword";
import LoadingSpinner from "../../components/common/LoadingSpinner";

function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [adminProfile, setAdminProfile] = useState(null);
  const [changePassword, setChangePassword] = useState(false);
  const [passwordChanged, setPasswordChanged] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    adminFetch("/admin/profile/")
      .then((res) => {
        if (!res.ok) throw new Error(`Server returned ${res.status}`);
        return res.json();
      })
      .then(setAdminProfile)
      .catch((err) => {
        console.error("Failed to load profile:", err);
        setError("Could not load your profile.");
      });
  }, []);

  if (error) {
    return (
      <Container className="py-4 px-3 px-md-5 d-flex w-100 flex-column gap-4 admin-pages">
        <p className="text-center text-danger my-5">{error}</p>
      </Container>
    );
  }
  if (!adminProfile) {
    return (
      <Container className="py-4 px-3 px-md-5 d-flex w-100 flex-column gap-4 admin-pages">
        <LoadingSpinner message="Loading profile..." fullScreen={true} />
      </Container>
    );
  }

  return (
    <Container className="py-4 px-3 px-md-5 d-flex w-100 flex-column gap-4 admin-pages">
      <div className="d-flex gap-1 flex-column">
        <h5 className="d-flex justify-content-start admin-heading m-0">
          Profile
        </h5>
        <p className="d-flex justify-content-start admin-subheading">
          Manage your profile information.
        </p>
      </div>
      <hr className="w-100 my-0 divider" />

      <Card className="h-auto w-md-75 w-90 align-self-center">
        <Card.Body className="p-3">
          {!isEditing ? (
            <ViewProfile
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

      <Card className="h-auto w-md-75 w-90 align-self-center">
        <Card.Body className="p-3">
          {!changePassword ? (
            <>
              <Row>
                <div className="d-flex flex-row justify-content-between align-items-center">
                  <span className="fs-6 fw-bold text-primary">Security</span>
                  <Button
                    variant="transparent"
                    onClick={() => {
                      setPasswordChanged(false);
                      setChangePassword(true);
                    }}
                    className="table-btn border-0"
                  >
                    <i className="bi bi-pencil-fill"></i>
                  </Button>
                </div>
              </Row>
              <hr className="my-2 divider-light" />
              <Row className="d-flex gap-2 fs-7 p-2 text-start">
                <Col xs={12} md={4} className="fw-bold">
                  Password
                </Col>
                <Col>
                  ••••••••
                  {passwordChanged && (
                    <span className="text-success ms-2">Password updated.</span>
                  )}
                </Col>
              </Row>
            </>
          ) : (
            <ChangePassword
              setChangePassword={setChangePassword}
              onSuccess={() => setPasswordChanged(true)}
            />
          )}
        </Card.Body>
      </Card>
    </Container>
  );
}

export default ProfilePage;
