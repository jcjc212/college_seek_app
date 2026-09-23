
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
    <Container className="py-4 px-5 d-flex flex-column gap-4">
      <div className="d-flex gap-1 flex-column">
        <h5 className="d-flex justify-content-start admin-heading m-0">
          Profile
        </h5>
        <p className="d-flex justify-content-start admin-subheading">
          Manage your profile information.
        </p>
      </div>
      <hr className="w-100 my-0 divider" />

        <Card className="h-auto fit-content align-self-center" style={{ minWidth: '600px' }}>
            <Card.Body className="p-5 d-flex flex-column gap-4">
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

                <h4 className="fs-5 text-start">
                    Security
                </h4>

                {!changePassword ? (
                <Row className="d-flex gap-2 text-start">
                    <Col>
            
                            Password
                    
                    </Col>
                    <Col>
                        {adminProfile.password}
                    </Col>
                </Row>
                ) : (
                    <ChangePassword
                        changePassword={changePassword}
                        setChangePassword={setChangePassword}
                    />
                        
                )}
                <div className="d-flex justify-content-end">
                    <Button
                        variant="primary"
                        className="w-auto text-light"
                        size="sm"
                        onClick={() => setChangePassword(true)}
                    >
                        Change Password
                    </Button>
                </div>
            </Card.Body>
        </Card>


    </Container>
  );
}

export default ProfilePage;
