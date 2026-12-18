import {
  Container,
  Card,
  Button,
  Row,
  Col,
  ProgressBar,
  Modal,
} from "react-bootstrap";
import { useState, useEffect } from "react";
import { adminFetch } from "../../utils/api";
import "../../admin.css";
import { useNavigate } from "react-router-dom";
import LoadingSpinner from "../../components/common/LoadingSpinner";

function DashboardPage() {
  const [showAllPrograms, setShowAllPrograms] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totals: { results: 0, programs: 0, universities: 0 },
    programs: [],
  });
  const navigate = useNavigate();

  useEffect(() => {
    adminFetch("/admin/dashboard/")
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Request failed (${res.status})`);
        }
        return res.json();
      })
      .then(setStats)
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Container className="py-4 px-md-5 px-3 d-flex gap-4 flex-column admin-pages bg-light">
        <LoadingSpinner message="Loading dashboard..." fullScreen={true} />;
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="py-4 px-md-5 px-3 d-flex gap-4 flex-column admin-pages bg-light">
        <p className="text-center text-danger my-5">Error: {error.message}</p>
      </Container>
    );
  }

  const programs = stats.programs || [];
  const topPrograms = programs.slice(0, 5);
  const maxRecommendations = Math.max(
    1,
    ...programs.map((p) => p.recommendationCount),
  );

  return (
    <Container className="py-4 px-md-5 px-3 d-flex gap-4 flex-column admin-pages bg-light">
      <div className="d-flex flex-column gap-1">
        <h5 className="d-flex justify-content-start admin-heading m-0">
          Dashboard
        </h5>
        <p className="d-flex justify-content-start text-start admin-subheading">
          An overview of programs, universities, and student recommendation
          activity
        </p>
      </div>
      <hr className="w-100 my-0 divider" />
      <Row>
        <Col className="p-2">
          <Card
            role="button"
            tabIndex={0}
            onClick={() => navigate("/admin/submissions")}
            className="rounded-3 text-primary-emphasis p-3 border"
            bg="primary-subtle"
          >
            <Card.Body className="d-flex gap-3 justify-content-center align-items-center">
              <i className="bi bi-clipboard-check fs-1"></i>
              <div className="text-start">
                <p className="fs-7">Results</p>
                <h4 className="fw-bold m-0 text-black">
                  {stats.totals.results}
                </h4>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col className="p-2">
          <Card
            role="button"
            tabIndex={0}
            onClick={() => navigate("/admin/programs")}
            className="rounded-3 text-primary-emphasis py-3 border"
            bg="primary-subtle"
          >
            <Card.Body className="d-flex gap-3 justify-content-center align-items-center">
              <i className="bi bi-mortarboard fs-1"></i>
              <div className="text-start">
                <p className="fs-7">Programs</p>
                <h4 className="fw-bold m-0 text-black">
                  {stats.totals.programs}
                </h4>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col className="p-2">
          <Card
            role="button"
            tabIndex={0}
            onClick={() => navigate("/admin/universities")}
            className="rounded-3 text-primary-emphasis py-3 border"
            bg="primary-subtle"
          >
            <Card.Body className="d-flex gap-3 justify-content-center align-items-center">
              <i className="bi bi-bank fs-1"></i>
              <div className="text-start">
                <p className="fs-7">Universities</p>
                <h4 className="fw-bold m-0 text-black">
                  {stats.totals.universities}
                </h4>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <Card className="py-2 border">
        <Card.Body className="d-flex flex-column gap-4">
          <div>
            <h5 className="text-start admin-heading">Recommendation Results</h5>
            <p className="text-start admin-subheading">
              The number of submissions for each program.
            </p>
          </div>
          <div className="d-flex flex-column gap-2">
            {topPrograms.length === 0 ? (
              <p className="text-muted fs-7 m-0">
                No program recommendation data available yet.
              </p>
            ) : (
              topPrograms.map((program) => {
                const percentage =
                  (program.recommendationCount / maxRecommendations) * 100;
                return (
                  <div key={program.id} className="d-flex flex-column gap-1">
                    <div className="d-flex justify-content-between">
                      <span className="text-start fs-7">{program.name}</span>
                      <span className="text-end fs-7">
                        {program.recommendationCount} records
                      </span>
                    </div>
                    <ProgressBar now={percentage} variant="secondary" />
                  </div>
                );
              })
            )}
          </div>
          <Button
            variant="outline-primary"
            size="sm"
            className="w-auto align-self-end"
            onClick={() => setShowAllPrograms(true)}
          >
            View All Programs
          </Button>

          <Modal
            centered
            scrollable
            show={showAllPrograms}
            onHide={() => setShowAllPrograms(false)}
            size="lg"
          >
            <Modal.Header closeButton>
              <Modal.Title className="fs-5">All Programs</Modal.Title>
            </Modal.Header>
            <Modal.Body className="py-4 px-5">
              <div className="d-flex flex-column gap-2">
                {[...programs]
                  .sort((a, b) => b.recommendationCount - a.recommendationCount)
                  .map((program) => {
                    const percentage =
                      (program.recommendationCount / maxRecommendations) * 100;
                    return (
                      <div
                        key={program.id}
                        className="d-flex flex-column gap-1"
                      >
                        <div className="d-flex justify-content-between">
                          <span className="text-start fs-7">
                            {program.name}
                          </span>
                          <span className="text-end fs-7">
                            {program.recommendationCount} records
                          </span>
                        </div>
                        <ProgressBar now={percentage} variant="secondary" />
                      </div>
                    );
                  })}
              </div>
            </Modal.Body>
          </Modal>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default DashboardPage;
