import { Row, Col, Card, ProgressBar, ButtonGroup, Button } from "react-bootstrap";
import { riasecResults } from "../../mockData";

export function HollandCode({ onNext, onBack, isFirstStep, isLastStep }) {
  return (
    <div className="d-flex justify-content-center align-items-stretch py-3 px-5">
      <Card className="p-3 w-100 riasec-card">
        <Card.Body className="d-flex justify-content-between align-items-center">
          {" "}
          <Button 
            variant = "link" 
            disabled={isFirstStep}
            onClick= {onBack}>
            <i className="bi bi-caret-left-fill fs-4"></i>
          </Button>
          
          <div className="d-flex flex-column gap-4 align-items-center fw-bold text-primary">
            <p className="fs-6 fw-bold text-primary"> Your Holland Code </p>  
              <div className = "d-flex gap-2">
                <Button 
                  className="holland border bg-secondary rounded-3 d-inline-flex align-items-center justify-content-center">
                  R
                </Button>
                <Button className="holland border bg-secondary rounded-3 d-inline-flex align-items-center justify-content-center">
                  I
                </Button>
                <Button className="holland border bg-secondary rounded-3 d-inline-flex align-items-center justify-content-center">
                  A
                </Button>
              </div>
                <span className="fs-8">Realistic + Investigative + Artistic</span>
            </div>

          <Button 
            variant = "link" 
            onClick={onNext}>
            <i className="bi bi-caret-right-fill fs-4"></i>
          </Button>
        </Card.Body>
      </Card>
    </div>
  );
}

export function RiasecGraph({ onNext, onBack, isFirstStep, isLastStep }) {
  return (
    <div className="d-flex justify-content-center align-items-stretch py-3 px-5">
      <Card className="p-3 w-100 riasec-card">
        <Card.Body className="d-flex justify-content-between align-items-center">
          <Button
            variant = "link"
            onClick = {onBack}>
            <i className="bi bi-caret-left-fill fs-4"></i>
          </Button>
          <div className = "d-flex flex-column flex-grow-1 mx-2 gap-1">
            <p className="fs-6 fw-bold"> Riasec Results </p>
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
            </div>
          <Button 
            variant = "link" 
             disabled={isLastStep}
            onClick={onNext}>
            <i className="bi bi-caret-right-fill fs-4"></i>
          </Button>
        </Card.Body>
      </Card>
    </div>
  );
}
