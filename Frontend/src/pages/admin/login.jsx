import { Button, Form, Container, Card, FloatingLabel } from "react-bootstrap";
import seek_app_logo from "../../assets/seek_app_logo.png";
import "../../admin.css";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { saveSession } from "../../utils/api";
function LogIn() {
  const [forgotPassword, setForgotPassword] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetMessage, setResetMessage] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogIn = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(
        `${import.meta.env.VITE_DJANGO_BASE_URL}/api/admin/login/`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        },
      );
      const data = await res.json();
      if (res.ok) {
        saveSession(data.token, data.user);
        navigate("/admin/dashboard");
      } else if (res.status === 429) {
        setError("Too many attempts. Please wait a minute and try again.");
      } else {
        setError(data.detail || "Login failed.");
      }
    } catch {
      setError("Could not reach the server.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(
        `${import.meta.env.VITE_DJANGO_BASE_URL}/api/admin/forgot-password/`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: resetEmail }),
        },
      );
      if (res.status === 429) {
        setError("Too many attempts. Please wait a minute and try again.");
        return;
      }
      const data = await res.json().catch(() => ({}));
      setResetMessage(
        data.detail ||
          "If an account with that email exists, password reset instructions have been sent.",
      );
      setEmailSent(true);
    } catch {
      setError("Could not reach the server.");
    } finally {
      setLoading(false);
    }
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
                  type="text"
                  placeholder="Email"
                  size="sm"
                  className="custom-placeholder"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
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
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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
              {error && <p className="text-danger fs-7 mb-2">{error}</p>}
              <Button
                variant="primary"
                type="submit"
                disabled={loading}
                className="w-100 text-light rounded-pill"
              >
                {loading ? "Logging in..." : "Log in"}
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
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  required
                />
              </FloatingLabel>
              {error && <p className="text-danger fs-7 mb-2">{error}</p>}
              <Button
                variant="primary"
                type="submit"
                disabled={loading}
                className="w-100 text-light"
              >
                {loading ? "Sending..." : "Submit"}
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
              {resetMessage ||
                "An email has been sent with instructions to reset your password."}
            </p>
          </Card.Body>
        </Card>
      )}
    </Container>
  );
}

export default LogIn;
