import { Container, Button } from "react-bootstrap";
import { useLocation, useNavigate } from "react-router-dom";

function NotFoundPage() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isAdminPath = pathname.startsWith("/admin");

  return (
    <Container className="min-vh-100 d-flex flex-column justify-content-center align-items-center text-center py-5">
      <h1 className="display-1 fw-bold text-primary mb-2">404</h1>
      <h2 className="h5 mb-2">Page not found</h2>
      <p className="text-muted mb-4">
        The page <code>{pathname}</code> doesn&apos;t exist.
      </p>
      <div className="d-flex gap-2">
        <Button
          variant="primary"
          onClick={() => navigate(isAdminPath ? "/admin/dashboard" : "/")}
        >
          {isAdminPath ? "Back to Dashboard" : "Go Home"}
        </Button>
        <Button variant="outline-primary" onClick={() => navigate(-1)}>
          Go Back
        </Button>
      </div>
    </Container>
  );
}

export default NotFoundPage;
