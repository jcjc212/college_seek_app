import "../../admin.css";
import { useState, useEffect, useCallback } from "react";
import { Container, Card, Button, Row, Col } from "react-bootstrap";
import { adminFetch } from "../../utils/api";
import EditProfile from "../../components/admin/EditProfile";
import ViewProfile from "../../components/admin/ViewProfile";
import ChangePassword from "../../components/admin/ChangePassword";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import FeedbackToast from "../../components/admin/FeedbackToast";

function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [adminProfile, setAdminProfile] = useState(null);
  const [changePassword, setChangePassword] = useState(false);
  const [error, setError] = useState("");

  const [toast, setToast] = useState({
    show: false,
    message: "",
    variant: "success",
  });

  const showToast = useCallback((message, variant = "success") => {
    setToast({ show: true, message, variant });
  }, []);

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

  const toastElement = (
    <FeedbackToast
      show={toast.show}
      variant={toast.variant}
      message={toast.message}
      onClose={() => setToast((prev) => ({ ...prev, show: false }))}
    />
  );
  if (error) {
    return (
      <>
        <Container className="py-4 px-3 px-md-5 d-flex w-100 flex-column gap-4 admin-pages">
          <p className="text-center text-danger my-5">{error}</p>
        </Container>
        {toastElement}
      </>
    );
  }
  if (!adminProfile) {
    return (
      <>
        <Container className="py-4 px-3 px-md-5 d-flex w-100 flex-column gap-4 admin-pages">
          <LoadingSpinner message="Loading profile..." fullScreen={true} />
        </Container>
        {toastElement}
      </>
    );
  }

  return (
    <>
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
                onSuccess={(message) =>
                  showToast(
                    message || "Profile updated successfully.",
                    "success",
                  )
                }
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
                  <Col>••••••••</Col>
                </Row>
              </>
            ) : (
              <ChangePassword
                setChangePassword={setChangePassword}
                onSuccess={() => {
                  showToast("Password changed successfully.", "success");
                }}
              />
            )}
          </Card.Body>
        </Card>
      </Container>
      {toastElement}
    </>
  );
}

export default ProfilePage;
