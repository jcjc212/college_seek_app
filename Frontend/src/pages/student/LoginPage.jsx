import { useState } from "react";
import { Form, Button, Container, Spinner, InputGroup } from "react-bootstrap";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../components/student/authContext";

function LoginPage() {
  const { user, login } = useAuth();
  const location = useLocation();
  const redirectTo = location.state?.from || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={redirectTo} replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password);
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
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </Form.Group>

          <Form.Group className="mb-3" controlId="loginPassword">
            <Form.Label>Password</Form.Label>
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
            <div className="alert alert-danger py-2 small" role="alert">
              {error}
            </div>
          )}

          <Button
            type="submit"
            variant="brand"
            className="w-100 fw-bold text-white"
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
          No account yet? <Link to="/auth/signup/">Sign up</Link>
        </p>
      </div>
    </Container>
  );
}

export default LoginPage;