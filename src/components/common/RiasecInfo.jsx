import {
  Row,
  Col,
  Card,
  ProgressBar,
  ButtonGroup,
  Button,
} from "react-bootstrap";
import { riasecResults } from "../../mockData";
import {
  RealisticCard,
  InvestigativeCard,
  ArtisticCard,
  SocialCard,
  EnterprisingCard,
  ConventionalCard,
} from "./RiasecDef";

import { RealisticModal, InvestigativeModal, ArtisticModal, SocialModal, EnterprisingModal, ConventionalModal } from "./RiasecDef";

export function HollandCode({ onNext, onBack, isFirstStep, isLastStep }) {
  return (
    <div className="d-flex justify-content-center align-items-stretch py-3">
      <Card className="p-3 w-100 riasec-card">
        <Card.Body className="d-flex justify-content-between align-items-center">
          {" "}
          <Button variant="link" disabled={isFirstStep} onClick={onBack}>
            <i className="bi bi-caret-left-fill fs-4"></i>
          </Button>
          <div className="d-flex flex-column gap-4 align-items-center fw-bold text-primary">
            <p className="fs-6 fw-bold text-primary"> Your Holland Code </p>
            <div className="d-flex gap-2">
              <RealisticCard></RealisticCard>
              <InvestigativeCard></InvestigativeCard>
              <ArtisticCard></ArtisticCard>
            <p className="fs-6 fw-bold text-primary"> Your Holland Code </p>  
              <div className = "d-flex gap-2">
                <RealisticModal></RealisticModal>
                <InvestigativeModal></InvestigativeModal>
                <ArtisticModal></ArtisticModal>
              </div>
                <span className="fs-8">Realistic + Investigative + Artistic</span>
            </div>
            <span className="fs-8">Realistic + Investigative + Artistic</span>
          </div>
          <Button variant="link" onClick={onNext}>
            <i className="bi bi-caret-right-fill fs-4"></i>
          </Button>
        </Card.Body>
      </Card>
    </div>
  );
}

export function RiasecGraph({ onNext, onBack, isFirstStep, isLastStep }) {
  return (
    <div className="d-flex justify-content-center align-items-stretch py-3">
      <Card className="p-3 w-100 riasec-card">
        <Card.Body className="d-flex justify-content-between align-items-center">
          <Button variant="link" onClick={onBack}>
            <i className="bi bi-caret-left-fill fs-4"></i>
          </Button>
          <div className="d-flex flex-column flex-grow-1 mx-2 gap-1">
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
            onClick={onNext}>
            <i className="bi bi-caret-right-fill fs-4"></i>
          </Button>
        </Card.Body>
      </Card>
    </div>
  );
}

export function SeeMore({ onNext, onBack, isFirstStep, isLastStep }) {
  return (
    <div className="d-flex justify-content-center align-items-stretch py-3 px-5">
      <Card className="p-3 w-100 riasec-card">
        <Card.Body className="d-flex justify-content-between align-items-center">
          <Button
            variant = "link"
            onClick = {onBack}>
            <i className="bi bi-caret-left-fill fs-4"></i>
          </Button>
          <div>
            <h3>More</h3>
            <Button
              variant = "link"
              onClick = {onNext}
              size = "lg">
              &#8594;
            </Button>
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

export function RealisticCard({ onNext, onBack, isFirstStep, isLastStep }) {
  return (
    <div className="d-flex justify-content-center align-items-stretch py-3 px-5">
      <Card className="p-3 w-100 riasec-card">
        <Card.Body className="d-flex justify-content-between align-items-center">
          <Button
            variant = "link"
            onClick = {onBack}>
            <i className="bi bi-caret-left-fill fs-4"></i>
          </Button>
          <div className = "text-start">
            <h3>Realistic</h3>
              <div>
                <p className = "fst-italic">Realistic careers involve working with hands, tools, and machines. Realistic activities often deal with plants, animals, and real-world materials like wood, tools, and machinery. Many of the careers involve practical problems and solutions, and occasionally working outdoors. </p>
              </div>
            </div>
          <Button 
            variant = "link" 
            disabled = {isLastStep}
            onClick={onNext}> 
            <i className="bi bi-caret-right-fill fs-4"></i>
          </Button>
        </Card.Body>
      </Card>
    </div>
  );
}

export function EnterprisingCard({ onNext, onBack, isFirstStep, isLastStep }) {
  return (
    <div className="d-flex justify-content-center align-items-stretch py-3 px-5">
      <Card className="p-3 w-100 riasec-card">
        <Card.Body className="d-flex justify-content-between align-items-center">
          <Button
            variant = "link"
            onClick = {onBack}>
            <i className="bi bi-caret-left-fill fs-4"></i>
          </Button>
          <div className = "text-start">
            <h3>Realistic</h3>
              <div>
                <p className = "fst-italic">Realistic careers involve working with hands, tools, and machines. Realistic activities often deal with plants, animals, and real-world materials like wood, tools, and machinery. Many of the careers involve practical problems and solutions, and occasionally working outdoors. </p>
              </div>
            </div>
          <Button 
            variant = "link" 
            disabled = {isLastStep}
            onClick={onNext}> 
            <i className="bi bi-caret-right-fill fs-4"></i>
          </Button>
        </Card.Body>
      </Card>
    </div>
  );
}
