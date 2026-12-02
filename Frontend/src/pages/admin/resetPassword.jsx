import { useState } from "react";
import { Button, Card, Container, FloatingLabel, Form } from "react-bootstrap";
import { Link, useNavigate, useParams } from "react-router-dom";
import seek_app_logo from "../../assets/seek_app_logo.png";
import "../../admin.css";

function ResetPassword() {
  const { uid, token } = useParams();
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(
        `${import.meta.env.VITE_DJANGO_BASE_URL}/api/admin/reset-password/`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            uid,
            token,
            new_password: newPassword,
          }),
        },
      );
      if (res.status === 429) {
        setError("Too many attempts. Please wait a minute and try again.");
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setSuccess(data.detail || "Password has been reset successfully.");
        setTimeout(() => navigate("/admin/login", { replace: true }), 1500);
      } else {
        const pwErrors = Array.isArray(data.new_password)
          ? data.new_password.join(" ")
          : data.new_password;
        setError(pwErrors || data.detail || "Could not reset password.");
      }
    } catch {
      setError("Could not reach the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container
      fluid
      className="d-flex justify-content-center align-items-center min-vh-100 bg-primary bg-gradient admin-pages"
    >
      <Card style={{ width: "400px" }} className="p-2">
        <Card.Body className="text-start">
          <Button
            as={Link}
            to="/admin/login"
            variant="link"
            size="sm"
            className="p-0 text-decoration-none text-primary"
          >
            Back to Login
          </Button>
          <div className="d-flex flex-column align-items-center mb-3 mt-1">
            <img
              src={seek_app_logo}
              alt="SEEK-APP Logo"
              style={{ width: "150px" }}
            />
            <h5 className="fw-bold">Reset Password</h5>
          </div>

          <Form onSubmit={handleSubmit}>
            <FloatingLabel
              controlId="floatingNewPassword"
              label="New Password"
              className="mb-3"
            >
              <Form.Control
                type="password"
                placeholder="New Password"
                size="sm"
                className="custom-placeholder"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </FloatingLabel>

            <FloatingLabel
              controlId="floatingConfirmPassword"
              label="Confirm New Password"
              className="mb-3"
            >
              <Form.Control
                type="password"
                placeholder="Confirm New Password"
                size="sm"
                className="custom-placeholder"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </FloatingLabel>

            {error && <p className="text-danger fs-7 mb-2">{error}</p>}
            {success && <p className="text-success fs-7 mb-2">{success}</p>}

            <Button
              variant="primary"
              type="submit"
              disabled={loading || Boolean(success)}
              className="w-100 text-light rounded-pill"
            >
              {loading ? "Resetting..." : "Reset Password"}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default ResetPassword;
