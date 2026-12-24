import { useEffect, useState } from "react";
import {
  Container,
  Card,
  Row,
  Col,
  Button,
  Spinner,
  Badge,
  ListGroup,
} from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { useAuth, authHeaders } from "../../components/student/authContext";

const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

const GENDER_LABELS = {
  male: "Male",
  female: "Female",
  prefer_not_to_say: "Prefer not to say",
};

function formatDate(isoString) {
  if (!isoString) return "Date unavailable";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return date.toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [results, setResults] = useState([]);
  const [loadingResults, setLoadingResults] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadResults = async () => {
      setLoadingResults(true);
      setError("");
      try {
        const res = await fetch(`${BASEURL}/auth/my-results/`, {
          headers: authHeaders(),
        });
        if (!res.ok) throw new Error("Could not load your assessment history.");
        const data = await res.json();
        if (active) setResults(Array.isArray(data) ? data : []);
      } catch (err) {
        if (active) {
          setError(
            err instanceof TypeError
              ? "Could not reach the server. Please try again."
              : err.message,
          );
        }
      } finally {
        if (active) setLoadingResults(false);
      }
    };

    loadResults();
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/auth/login", { replace: true });
  };

  return (
    <Container className="py-5 px-4 px-md-0" style={{ maxWidth: 820 }}>
      {/* Account Summary Card */}
      <Card className="border-primary-subtle mb-4">
        <Card.Body className="p-4">
          <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4">
            <div className="d-flex align-items-center gap-3">
              <div
                className="rounded-circle bg-light border border-primary-subtle d-flex align-items-center justify-content-center text-primary-emphasis"
                style={{ width: 56, height: 56, fontSize: "1.75rem" }}
              >
                <i className="bi bi-person-fill" />
              </div>
              <div>
                <h4 className="mb-0 text-primary-emphasis">
                  {user?.first_name || "Student"}
                </h4>
                <div className="text-muted small">{user?.email}</div>
              </div>
            </div>

            <div className="d-flex gap-2">
              <Button
                as={Link}
                to="/seek-my-college"
                variant="brand"
                size="sm"
                className="text-white fw-semibold"
              >
                <i className="bi bi-compass me-1" />
                New Assessment
              </Button>
              <Button variant="outline-danger" size="sm" onClick={handleLogout}>
                <i className="bi bi-box-arrow-right me-1" />
                Log out
              </Button>
            </div>
          </div>

          <Row className="g-3">
            <Col xs={6} sm={4}>
              <div className="text-muted small">First Name</div>
              <div className="fw-semibold">{user?.first_name || "—"}</div>
            </Col>
            <Col xs={6} sm={4}>
              <div className="text-muted small">Gender</div>
              <div className="fw-semibold">
                {GENDER_LABELS[user?.gender] || "—"}
              </div>
            </Col>
            <Col xs={6} sm={4}>
              <div className="text-muted small">Age</div>
              <div className="fw-semibold">{user?.age ?? "—"}</div>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Saved Results History */}
      <Card className="border-primary-subtle">
        <Card.Header className="bg-white border-bottom border-primary-subtle py-3 px-4 d-flex justify-content-between align-items-center">
          <h5 className="mb-0 text-primary-emphasis">My Assessment Results</h5>
          <Badge bg="light" text="dark" className="border">
            {results.length} {results.length === 1 ? "result" : "results"}
          </Badge>
        </Card.Header>

        <Card.Body className="p-0">
          {loadingResults ? (
            <div className="text-center py-5">
              <Spinner animation="border" size="sm" className="me-2" />
              <span className="text-muted small">Loading your results...</span>
            </div>
          ) : error ? (
            <div
              className="alert alert-danger m-4 mb-4 py-2 small"
              role="alert"
            >
              {error}
            </div>
          ) : results.length === 0 ? (
            <div className="text-center py-5 px-4">
              <i className="bi bi-journal-text text-muted fs-1 d-block mb-2" />
              <p className="text-muted mb-3">
                You haven&apos;t completed an assessment yet.
              </p>
              <Button
                as={Link}
                to="/seek-my-college"
                variant="brand"
                className="text-white fw-semibold"
              >
                Take your first assessment
              </Button>
            </div>
          ) : (
            <ListGroup variant="flush">
              {results.map((item) => (
                <ListGroup.Item
                  key={item.result_id}
                  className="px-4 py-3 d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2"
                >
                  <div>
                    <div className="fw-semibold text-primary-emphasis">
                      {item.result_id}
                    </div>
                    <div className="small text-muted">
                      {item.strand ? `${item.strand} • ` : ""}
                      {item.top_trait
                        ? `Top Interest: ${item.top_trait} • `
                        : ""}
                      {formatDate(item.created_at)}
                    </div>
                    {Array.isArray(item.top_programs) &&
                      item.top_programs.length > 0 && (
                        <div className="small text-muted mt-1">
                          Top Matches: {item.top_programs.join(", ")}
                        </div>
                      )}
                  </div>

                  <Button
                    as={Link}
                    to={`/results/${item.result_id}`}
                    variant="outline-primary"
                    size="sm"
                  >
                    View Results
                  </Button>
                </ListGroup.Item>
              ))}
            </ListGroup>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
}

export default ProfilePage;
