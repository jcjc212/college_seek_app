import { useState } from "react";
import {
  Form,
  Button,
  Container,
  Spinner,
  InputGroup,
  ProgressBar,
} from "react-bootstrap";
import { Link, useParams, useNavigate, useSearchParams } from "react-router-dom";

const BASEURL = (import.meta.env.VITE_DJANGO_BASE_URL || "").replace(/\/+$/, "");

function getPasswordChecks(password) {
  return {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSymbol: /[^A-Za-z0-9]/.test(password),
  };
}

function getPasswordStrength(password) {
  if (!password) return { score: 0, label: "", variant: "secondary" };
  const c = getPasswordChecks(password);
  const types = [c.hasUpper, c.hasLower, c.hasNumber, c.hasSymbol].filter(Boolean).length;

  if (!c.minLength || types <= 2) {
    return { score: 33, label: "Weak", variant: "danger" };
  }
  if (types === 3) {
    return { score: 66, label: "Fair", variant: "warning" };
  }
  return { score: 100, label: "Strong", variant: "success" };
}

function ResetPasswordPage() {
  const { uid, token } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const email = (searchParams.get("email") || "").trim();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const checks = getPasswordChecks(password);
  const strength = getPasswordStrength(password);
  const passwordGood = checks.minLength && strength.score >= 66;
  const passwordsMatch = confirm.length > 0 && password === confirm;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError("");

    if (!checks.minLength) {
      return setError("Password must be at least 8 characters.");
    }
    if (!passwordGood) {
      return setError(
        "Please choose a stronger password (include uppercase, lowercase, numbers, or symbols).",
      );
    }
    if (password !== confirm) {
      return setError("Passwords do not match.");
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
      setTimeout(
        () =>
          navigate(
            email ? `/auth/login?email=${encodeURIComponent(email)}` : "/auth/login",
            { replace: true },
          ),
        2500,
      );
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

  const loginHref = email
    ? `/auth/login?email=${encodeURIComponent(email)}`
    : "/auth/login";

  return (
    <Container className="px-4 px-md-0">
      <div
        className="bg-white border border-primary-subtle mx-auto my-5 p-4 p-md-5 text-start rounded"
        style={{ maxWidth: 460 }}
      >
        <h3 className="text-primary-emphasis mb-1">Reset Password</h3>
        <p className="text-muted small mb-3">Enter your new password below.</p>

        {email && (
          <div className="bg-light border rounded px-3 py-2 mb-4 small">
            <span className="text-muted me-1">Account:</span>
            <span className="fw-semibold text-dark text-break">{email}</span>
          </div>
        )}

        {success ? (
          <>
            <div className="alert alert-success py-2 small" role="alert">
              {success} Redirecting to login...
            </div>
            <Link
              to={loginHref}
              className="btn btn-brand w-100 fw-bold text-white"
            >
              Go to login
            </Link>
          </>
        ) : (
          <Form onSubmit={handleSubmit} noValidate>
            <Form.Group className="mb-3" controlId="newPassword">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <Form.Label className="mb-0">New password</Form.Label>
                {password && (
                  <span className={`small fw-semibold text-${strength.variant}`}>
                    {strength.label}
                  </span>
                )}
              </div>
              <InputGroup>
                <Form.Control
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={password}
                  isValid={passwordGood}
                  isInvalid={password.length > 0 && !passwordGood}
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

              {password && (
                <div className="mt-2">
                    <ProgressBar
                    now={strength.score}
                    variant={strength.variant}
                    style={{ height: 6 }}
                    className="mb-2"
                    />
                    <div className="small d-flex flex-wrap gap-2">
                    <span className={checks.minLength ? "text-success" : "text-muted"}>
                        <i
                        className={`bi ${checks.minLength ? "bi-check-circle-fill" : "bi-circle"} me-1`}
                        />
                        8+ chars
                    </span>
                    <span className={checks.hasUpper ? "text-success" : "text-muted"}>
                        <i
                        className={`bi ${checks.hasUpper ? "bi-check-circle-fill" : "bi-circle"} me-1`}
                        />
                        Uppercase
                    </span>
                    <span className={checks.hasLower ? "text-success" : "text-muted"}>
                        <i
                        className={`bi ${checks.hasLower ? "bi-check-circle-fill" : "bi-circle"} me-1`}
                        />
                        Lowercase
                    </span>
                    <span className={checks.hasNumber ? "text-success" : "text-muted"}>
                        <i
                        className={`bi ${checks.hasNumber ? "bi-check-circle-fill" : "bi-circle"} me-1`}
                        />
                        Number
                    </span>
                    <span className={checks.hasSymbol ? "text-success" : "text-muted"}>
                        <i
                        className={`bi ${checks.hasSymbol ? "bi-check-circle-fill" : "bi-circle"} me-1`}
                        />
                        Symbol
                    </span>
                    </div>
                    <div className="small text-muted mt-1">
                    Use 8+ characters and at least 3 of: uppercase, lowercase, number, symbol.
                    </div>
                </div>
                )}
            </Form.Group>

            <Form.Group className="mb-2" controlId="confirmPassword">
              <Form.Label>Confirm new password</Form.Label>
              <Form.Control
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={confirm}
                isValid={passwordsMatch}
                isInvalid={confirm.length > 0 && !passwordsMatch}
                onChange={(e) => setConfirm(e.target.value)}
              />
              {confirm.length > 0 && (
                <Form.Control.Feedback type={passwordsMatch ? "valid" : "invalid"}>
                  {passwordsMatch
                    ? "Passwords match."
                    : "Passwords do not match."}
                </Form.Control.Feedback>
              )}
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