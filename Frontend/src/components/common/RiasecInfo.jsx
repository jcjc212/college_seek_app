import {
  Row,
  Col,
  Card,
  ProgressBar,
  ButtonGroup,
  Button,
} from "react-bootstrap";
import { riasecResults } from "../../mockData";
import { RealisticModal, InvestigativeModal, ArtisticModal, SocialModal, EnterprisingModal, ConventionalModal } from "./RiasecDef";

const MODAL_BY_LETTER  = {
  R: RealisticModal,
  I: InvestigativeModal,
  A: ArtisticModal,
  S: SocialModal,
  E: EnterprisingModal,
  C: ConventionalModal,
};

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
              <RealisticModal></RealisticModal>
              <InvestigativeModal></InvestigativeModal>
              <ArtisticModal></ArtisticModal>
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
          <Button
           variant="link" 
           className="flex-shrink-0 px-1"
           disabled={isFirstStep} 
           onClick={onBack}>
            <i className="bi bi-caret-left-fill fs-4 riasec-arrow"></i>
          </Button>

          <div className="d-flex flex-column flex-grow-1 mx-1 gap-1 riasec-graph">
            <p className="fs-6 fw-bold text-center mb-1"> Riasec Results </p>
            {riasecResults.map((item) => {
              const [letter, name] = item.category.split(" - ");
              const LetterModal = MODAL_BY_LETTER[letter];

              return(
              <div className="riasec-row" key={item.category}>
                  <div className="d-flex gap-2 align-items-center riasec-label"> 
                    {LetterModal && <LetterModal />}
                    <span>{name}</span>
                  </div>
                  <ProgressBar
                    now={item.score}
                    variant="secondary"
                    className="riasec-bar m-0"
                    style={{ height: "5px" }}
                  />
                <span className="riasec-score text-end">{item.score}%</span>
                </div>
              );
            })}
          </div>

          <Button 
            variant = "link"
            className = "flex-shrink-0 px-1"
            disabled = {isLastStep} 
            onClick={onNext}>
            <i className="bi bi-caret-right-fill fs-4 riasec-arrow"></i>
          </Button>
        </Card.Body>
      </Card>
    </div>
  );
}
