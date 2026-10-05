import { Button, Form, Container, Card, FloatingLabel } from "react-bootstrap";
import seek_app_logo from "../../assets/seek_app_logo.png";
import "../../Admin.css";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
function LogIn() {
  const [forgotPassword, setForgotPassword] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const navigate = useNavigate();

  const handleLogIn = () => {
    event.preventDefault();
    navigate("/admin/dashboard");
  };

  const handleForgotPassword = () => {
    event.preventDefault();
    setEmailSent(true);
  };

  const handleBackToLogin = () => {
    setForgotPassword(false);
    setEmailSent(false);
  };

  return (
    <Container
      fluid
      className="d-flex justify-content-center align-items-center min-vh-100 bg-primary bg-gradient admin-pages"
    >
      {!forgotPassword && (
        <Card style={{ width: "400px" }} className="p-2">
          <Card.Body className="text-start">
            <div className="d-flex flex-column align-items-center mb-2 mt-2">
              <img
                src={seek_app_logo}
                alt="SEEK-APP Logo"
                style={{ width: "150px" }}
              />
              <h5 className="fw-bold">Login</h5>
            </div>

            <Form onSubmit={handleLogIn}>
              <FloatingLabel
                controlId="floatingInput"
                label="Email Address"
                className="mb-3"
              >
                <Form.Control
                  type="email"
                  placeholder="Email"
                  size="sm"
                  className="custom-placeholder"
                />
              </FloatingLabel>

              <FloatingLabel
                controlId="floatingPassword"
                label="Password"
                className="mb-1"
              >
                <Form.Control
                  type="password"
                  placeholder="Password"
                  size="sm"
                  className="custom-placeholder"
                />
              </FloatingLabel>
              <Button
                variant="link"
                size="sm"
                onClick={() => setForgotPassword(true)}
                className="mb-3 p-0 text-decoration-none text-primary"
              >
                Forgot Password?
              </Button>
              <Button
                variant="primary"
                type="submit"
                className="w-100 text-light rounded-pill"
              >
                Log in
              </Button>
            </Form>
          </Card.Body>
        </Card>
      )}
      {forgotPassword && !emailSent && (
        <Card style={{ width: "400px" }}>
          <Card.Body className="text-start">
            <Button
              variant="link"
              size="sm"
              className="p-0 text-decoration-none text-primary"
              onClick={() => setForgotPassword(false)}
            >
              Back to Login
            </Button>
            <div className="d-flex flex-column align-items-center mb-4">
              <img
                src={seek_app_logo}
                alt="SEEK-APP Logo"
                style={{ width: "150px" }}
              />
              <h4>Forgot Password?</h4>
            </div>

            <Form onSubmit={handleForgotPassword}>
              <FloatingLabel
                controlId="floatingInput"
                label="Email Address"
                className="mb-3"
              >
                <Form.Control
                  type="email"
                  placeholder="Email"
                  size="sm"
                  className="custom-placeholder"
                />
              </FloatingLabel>

              <Button
                variant="primary"
                type="submit"
                className="w-100 text-light"
              >
                Submit
              </Button>
            </Form>
          </Card.Body>
        </Card>
      )}

      {forgotPassword && emailSent && (
        <Card style={{ width: "400px" }}>
          <Card.Body className="text-start">
            <Button
              variant="link"
              size="sm"
              className="p-0 text-decoration-none text-primary"
              onClick={() => setForgotPassword(false)}
            >
              Back to Login
            </Button>
            <div className="d-flex flex-column align-items-center mb-4">
              <img
                src={seek_app_logo}
                alt="SEEK-APP Logo"
                style={{ width: "150px" }}
              />
              <h4>Email Sent</h4>
            </div>
            <p>
              {" "}
              An email has been sent with instructions to reset your password.
            </p>
          </Card.Body>
        </Card>
      )}
    </Container>
  );
}

export default LogIn;
