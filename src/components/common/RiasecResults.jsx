import { Row, Col, Card, ProgressBar } from "react-bootstrap";
import { riasecResults } from "../../mockData";
function RiasecResults() {
  return (
    <Row className="d-flex justify-content-center align-items-stretch py-3 px-5">
      <Col md={4}>
        <Card className="p-3 h-100">
          <Card.Body className="d-flex flex-column gap-2 justify-content-center align-items-center">
            {" "}
            <p className="fs-6 fw-bold text-primary"> Your Holland Code </p>
            <div className="d-flex gap-2 justify-content-center align-items-center fw-bold text-primary">
              <div className="holland border bg-secondary rounded-3 d-inline-flex align-items-center justify-content-center">
                R
              </div>
              <div className="holland border bg-secondary rounded-3 d-inline-flex align-items-center justify-content-center">
                I
              </div>
              <div className="holland border bg-secondary rounded-3 d-inline-flex align-items-center justify-content-center">
                A
              </div>
            </div>
            <span className="fs-8">Realistic + Investigative + Artistic</span>
          </Card.Body>
        </Card>
      </Col>

      <Col>
        <Card className="p-3 h-100">
          <Card.Body className="d-flex flex-column gap-1 fs-8">
            <p className="fs-6"> Riasec Results </p>
            {riasecResults.map((item) => (
              <div key={item.category}>
                <div className="d-flex justify-content-between mb-1">
                  <span>{item.category}</span>
                  <span>{item.score}%</span>
                </div>

                <ProgressBar
                  now={item.score}
                  variant="secondary"
                  style={{ height: "5px" }}
                />
              </div>
            ))}
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
}

export default RiasecResults;
