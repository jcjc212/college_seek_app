import {
  Container,
  Card,
  Button,
  Row,
  Col,
  ProgressBar,
  Modal,
} from "react-bootstrap";
import { submissions, programs, universities } from "../../mockData";
import { useState } from "react";
import "../../admin.css";

function DashboardPage() {
  const [showAllPrograms, setShowAllPrograms] = useState(false);
  const topPrograms = [...programs]
    .sort((a, b) => b.recommendationCount - a.recommendationCount)
    .slice(0, 5);
  const maxRecommendations = Math.max(
    ...programs.map((program) => program.recommendationCount),
  );
  return (
    <Container className="py-4 px-5 d-flex gap-4 flex-column admin-pages">
      <h5 className="d-flex justify-content-start admin-heading m-0">
        Dashboard
      </h5>
      <hr className="w-100 my-0 divider" />
      <Row>
        <Col>
          <Card className="rounded-3" variant="primary" bg="primary">
            <Card.Body className="d-flex flex-column gap-2">
              <h6 className="text-light">Programs</h6>
              <h4 className="text-light">{programs.length}</h4>
            </Card.Body>
          </Card>
        </Col>
        <Col>
          <Card className="rounded-3" variant="primary" bg="primary">
            <Card.Body className="d-flex flex-column gap-2">
              <h6 className="text-light">Universities</h6>
              <h4 className="text-light">{universities.length}</h4>
            </Card.Body>
          </Card>
        </Col>
        <Col>
          <Card className="rounded-3" variant="primary" bg="primary">
            <Card.Body className="d-flex flex-column gap-2">
              <h6 className="text-light">Total Submissions</h6>
              <h4 className="text-light">{submissions.length}</h4>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <Card>
        <Card.Body className="d-flex flex-column gap-2">
          <div>
            <h5 className="text-start admin-heading">Program Submissions</h5>
            <p className="text-start admin-subheading">
              The number of submissions for each program.
            </p>
          </div>
          <div className="d-flex flex-column gap-2">
            {topPrograms.map((program) => {
              const percentage =
                (program.recommendationCount / maxRecommendations) * 100;
              return (
                <div key={program.id} className="d-flex flex-column gap-1">
                  <div className="d-flex justify-content-between">
                    <span className="text-start">{program.name}</span>
                    <span className="text-end">
                      {program.recommendationCount} submissions
                    </span>
                  </div>
                  <ProgressBar now={percentage} variant="primary" />
                </div>
              );
            })}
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
              <Modal.Title>All Programs</Modal.Title>
            </Modal.Header>
            <Modal.Body>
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
                          <span className="text-start">{program.name}</span>
                          <span className="text-end">
                            {program.recommendationCount} submissions
                          </span>
                        </div>
                        <ProgressBar now={percentage} variant="primary" />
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
