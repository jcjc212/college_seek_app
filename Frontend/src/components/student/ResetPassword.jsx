import { useState } from "react";
import { Form, Button, Container, Spinner, InputGroup } from "react-bootstrap";
import { Link, useParams, useNavigate } from "react-router-dom";

const BASEURL = (import.meta.env.VITE_DJANGO_BASE_URL || "").replace(/\/+$/, "");

function ResetPasswordPage() {
  const { uid, token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${BASEURL}/auth/password-reset-confirm/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid, token, new_password: password }),
      });
      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.error || "Could not reset your password.");
      }

      setSuccess(data?.message || "Password updated successfully.");
      setTimeout(() => navigate("/auth/login", { replace: true }), 2500);
    } catch (err) {
      setError(
        err instanceof TypeError
          ? "Could not reach the server. Please try again."
          : err.message,
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container className="px-3 px-md-0">
      <div
        className="reset-password-card mx-auto my-4 my-md-5 p-4 p-md-5 text-start rounded-4"
        style={{ maxWidth: 460 }}
      >
        <h3 className="fw-bold text-primary-emphasis mb-1">Reset Password</h3>
        <p className="text-muted small mb-4">Enter your new password below.</p>

        {success ? (
          <>
            <div className="alert alert-success py-2 small" role="alert">
              {success} Redirecting to login...
            </div>
            <Link
              to="/auth/login"
              className="btn btn-brand w-100 fw-bold text-white py-2"
            >
              Go to login
            </Link>
          </>
        ) : (
          <Form onSubmit={handleSubmit} noValidate>
            <Form.Group className="mb-3" controlId="newPassword">
              <Form.Label className="fw-medium">New password</Form.Label>
              <InputGroup>
                <Form.Control
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="py-2"
                />
                <Button
                  variant="outline-secondary"
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="px-3"
                >
                  <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`} />
                </Button>
              </InputGroup>
            </Form.Group>

            <Form.Group className="mb-2" controlId="confirmPassword">
              <Form.Label className="fw-medium">Confirm new password</Form.Label>
              <InputGroup>
                <Form.Control
                  type={showConfirm ? "text" : "password"}
                  autoComplete="new-password"
                  value={confirm}
                  isInvalid={Boolean(confirm) && confirm !== password}
                  onChange={(e) => setConfirm(e.target.value)}
                  className="py-2"
                />
                <Button
                  variant="outline-secondary"
                  type="button"
                  onClick={() => setShowConfirm((s) => !s)}
                  aria-label={
                    showConfirm ? "Hide confirm password" : "Show confirm password"
                  }
                  className="px-3"
                >
                  <i className={`bi ${showConfirm ? "bi-eye-slash" : "bi-eye"}`} />
                </Button>
                <Form.Control.Feedback type="invalid">
                  Passwords do not match.
                </Form.Control.Feedback>
              </InputGroup>
            </Form.Group>

            {error && (
              <div className="alert alert-danger py-2 small mt-3" role="alert">
                {error}
                {error.includes("Invalid or expired") && (
                  <div className="mt-1">
                    <Link to="/auth/login">Request a new link</Link>
                  </div>
                )}
              </div>
            )}

            <Button
              type="submit"
              variant="brand"
              className="w-100 fw-bold text-white py-2 mt-3"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Spinner
                    as="span"
                    animation="border"
                    size="sm"
                    className="me-2"
                    aria-hidden="true"
                  />
                  Updating...
                </>
              ) : (
                "Update password"
              )}
            </Button>
          </Form>
        )}
      </div>
    </Container>
  );
}

export default ResetPasswordPage;