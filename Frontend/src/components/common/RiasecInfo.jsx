import { Card, ProgressBar, Badge } from "react-bootstrap";
import { riasecResults } from "../../mockData";
import {
  RealisticModal,
  InvestigativeModal,
  ArtisticModal,
  SocialModal,
  EnterprisingModal,
  ConventionalModal,
} from "./RiasecDef";

const MODAL_BY_LETTER = {
  R: RealisticModal,
  I: InvestigativeModal,
  A: ArtisticModal,
  S: SocialModal,
  E: EnterprisingModal,
  C: ConventionalModal,
};

export function RiasecGraph({ results }) {
  const sorted = [...results].sort((a, b) => b.percentage - a.percentage);

  return (
    <div className="d-flex justify-content-center align-items-stretch py-3">
      <Card className="p-3 w-100 riasec-card">
        <Card.Body className="d-flex justify-content-between align-items-center">
          <div className="d-flex flex-column flex-grow-1 mx-1 gap-1 riasec-graph">
            <p className="fs-6 fw-bold text-center mb-1"> Interest Profile </p>
            {sorted.map((item) => {
              const LetterModal = MODAL_BY_LETTER[item.letter];
              return (
                <div className="riasec-row" key={item.letter}>
                  <div className="d-flex gap-2 align-items-center riasec-label">
                    {LetterModal && <LetterModal />}
                    <span>{item.category}</span>
                  </div>
                  <ProgressBar
                    now={item.percentage}
                    variant="secondary"
                    className="riasec-bar m-0"
                    style={{ height: "5px" }}
                  />
                  <span className="riasec-score text-end">
                    {item.percentage}%
                  </span>
                </div>
              );
            })}
            <p className="text-muted fs-8 text-center mt-2 mb-0">
              Click the R, I, A, S, E, C buttons to view its meaning.
            </p>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
}
