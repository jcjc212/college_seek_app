import { useState } from "react";
import { Form, Button, Container, Spinner, InputGroup, Row, Col } from "react-bootstrap";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../components/student/authContext";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function SignupPage() {
  const { user, signup } = useAuth();
  const location = useLocation();
  const redirectTo = location.state?.from || "/";

  const [fullName, setFullName] = useState("");
  const [gender, setGender] = useState("");
  const [age, setAge] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={redirectTo} replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError("");

    const trimmedAge = age.trim();
    const parsedAge = Number.parseInt(trimmedAge, 10);

    if (!fullName.trim()) return setError("Please enter your full name.");
    if (!gender) return setError("Please select your gender.");
    if (
      !trimmedAge ||
      !/^\d+$/.test(trimmedAge) ||
      Number.isNaN(parsedAge) ||
      parsedAge < 13 ||
      parsedAge > 100
    ) {
      return setError("Please enter a valid age (13–100).");
    }
    if (!EMAIL_RE.test(email.trim())) {
      return setError("Please enter a valid email address.");
    }
    if (password.length < 8) {
      return setError("Password must be at least 8 characters.");
    }
    if (password !== confirm) return setError("Passwords do not match.");

    setSubmitting(true);
    try {
      await signup(fullName.trim(), email.trim(), password, gender, parsedAge);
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
        <h3 className="text-primary-emphasis mb-1">Create an account</h3>
        <p className="text-muted small mb-4">
          Keep all your assessment results in one place.
        </p>

        <Form onSubmit={handleSubmit} noValidate>
          <Form.Group className="mb-3" controlId="signupName">
            <Form.Label>Full name</Form.Label>
            <Form.Control
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </Form.Group>

          <Row className="mb-3 g-3">
            <Col xs={7}>
              <Form.Group controlId="signupGender">
                <Form.Label>Gender</Form.Label>
                <Form.Select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                >
                  <option value="">Select...</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="prefer_not_to_say">Prefer not to say</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col xs={5}>
              <Form.Group controlId="signupAge">
                <Form.Label>Age</Form.Label>
                <Form.Control
                  type="number"
                  min={13}
                  max={100}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="e.g. 18"
                />
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="mb-3" controlId="signupEmail">
            <Form.Label>Email</Form.Label>
            <Form.Control
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </Form.Group>

          <Form.Group className="mb-3" controlId="signupPassword">
            <Form.Label>Password</Form.Label>
            <InputGroup>
              <Form.Control
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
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
            <Form.Text muted>At least 8 characters.</Form.Text>
          </Form.Group>

          <Form.Group className="mb-3" controlId="signupConfirm">
            <Form.Label>Confirm password</Form.Label>
            <Form.Control
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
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
                Creating account...
              </>
            ) : (
              "Sign up"
            )}
          </Button>
        </Form>

        <p className="small text-center mt-4 mb-0">
          Already have an account? <Link to="/auth/login">Log in</Link>
        </p>
      </div>
    </Container>
  );
}

export default SignupPage;