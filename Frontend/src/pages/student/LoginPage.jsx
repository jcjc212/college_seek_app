import { useState } from "react";
import {
  Form,
  Button,
  Container,
  Spinner,
  InputGroup,
  Modal,
} from "react-bootstrap";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../components/student/authContext";

const BASEURL = (import.meta.env.VITE_DJANGO_BASE_URL || "").replace(/\/+$/, "");
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function LoginPage() {
  const { user, login } = useAuth();
  const location = useLocation();
  const redirectTo = location.state?.from || "/home";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [showForgot, setShowForgot] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetSubmitting, setResetSubmitting] = useState(false);
  const [resetStatus, setResetStatus] = useState(null); // { type: 'success' | 'danger', message: string }

  if (user) return <Navigate to={redirectTo} replace />;

  const trimmedEmail = email.trim();
  const emailValid = EMAIL_RE.test(trimmedEmail);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError("");

    if (!trimmedEmail || !password) {
      setError("Please enter your email and password.");
      return;
    }
    if (!emailValid) {
      setError("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      await login(trimmedEmail, password);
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

  const openForgotModal = () => {
    setResetEmail(trimmedEmail);
    setResetStatus(null);
    setShowForgot(true);
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (resetSubmitting) return;
    setResetStatus(null);

    const targetEmail = resetEmail.trim();
    if (!EMAIL_RE.test(targetEmail)) {
      setResetStatus({
        type: "danger",
        message: "Please enter a valid email address.",
      });
      return;
    }

    setResetSubmitting(true);
    try {
      const res = await fetch(`${BASEURL}/auth/password-reset/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail }),
      });

      if (res.status === 404) {
        setResetStatus({
          type: "danger",
          message:
            "Password reset is not enabled on the server yet. Please contact your administrator.",
        });
        return;
      }

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error || "Could not send reset instructions.");
      }

      setResetStatus({
        type: "success",
        message:
          data?.message ||
          "If an account exists for that email, password reset instructions have been sent.",
      });
    } catch (err) {
      setResetStatus({
        type: "danger",
        message:
          err instanceof TypeError
            ? "Could not reach the server. Please try again."
            : err.message,
      });
    } finally {
      setResetSubmitting(false);
    }
  };

  return (
    <Container className="px-4 px-md-0">
      <div
        className="bg-white border border-primary-subtle mx-auto my-5 p-4 p-md-5 text-start rounded"
        style={{ maxWidth: 460 }}
      >
        <h3 className="text-primary-emphasis mb-1">Welcome Student!</h3>
        <p className="text-muted small mb-4">
          Log in to save your results to your account.
        </p>

        <Form onSubmit={handleSubmit} noValidate>
          <Form.Group className="mb-3" controlId="loginEmail">
            <Form.Label>Email</Form.Label>
            <Form.Control
              type="email"
              autoComplete="email"
              value={email}
              isInvalid={Boolean(trimmedEmail) && !emailValid}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
            {trimmedEmail && !emailValid && (
              <Form.Control.Feedback type="invalid">
                Enter a valid email format.
              </Form.Control.Feedback>
            )}
          </Form.Group>

          <Form.Group className="mb-2" controlId="loginPassword">
            <div className="d-flex justify-content-between align-items-center">
              <Form.Label className="mb-1">Password</Form.Label>
              <button
                type="button"
                onClick={openForgotModal}
                className="btn btn-link p-0 small text-decoration-none"
              >
                Forgot password?
              </button>
            </div>
            <InputGroup>
              <Form.Control
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Button
                variant="outline-secondary"
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`} />
              </Button>
            </InputGroup>
          </Form.Group>

          {error && (
            <div className="alert alert-danger py-2 small mt-3" role="alert">
              {error}
            </div>
          )}

          <Button
            type="submit"
            variant="brand"
            className="w-100 fw-bold text-white mt-3"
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
                Logging in...
              </>
            ) : (
              "Log in"
            )}
          </Button>
        </Form>

        <p className="small text-center mt-4 mb-1">
          No account yet? <Link to="/auth/signup">Sign up</Link>
        </p>
      </div>

      <Modal show={showForgot} onHide={() => setShowForgot(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="h5 text-primary-emphasis">
            Reset Password
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleForgotSubmit} noValidate>
          <Modal.Body>
            <p className="small text-muted">
              Enter the email address linked to your student account.
            </p>
            <Form.Group controlId="resetEmail">
              <Form.Control
                type="email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </Form.Group>
            {resetStatus && (
              <div
                className={`alert alert-${resetStatus.type} py-2 small mt-3 mb-0`}
                role="alert"
              >
                {resetStatus.message}
              </div>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="outline-secondary"
              type="button"
              onClick={() => setShowForgot(false)}
            >
              Close
            </Button>
            <Button
              type="submit"
              variant="brand"
              className="text-white fw-semibold"
              disabled={resetSubmitting}
            >
              {resetSubmitting ? "Sending..." : "Send reset link"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
}

export default LoginPage;
