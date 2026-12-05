import React from "react";
import "../../Student.css";
import { Row, Col, Badge } from "react-bootstrap";

function ProgramsList({ programs }) {
  return (
    <div className="pt-3">
      {programs.map((program) => (
        <div
          key={program.id}
          className="mb-3 border border-primary-subtle text-start p-4 rounded bg-white program-card"
        >
          <Row className="flex-grow-1 min-h-0">
            <Col sm={12} md={4} className="d-flex flex-column min-h-0">
              <div>
                <h4 className="fw-bold text-primary">{program.name}</h4>
              </div>
              <div>
                <p className="fs-8 fw-semibold mt-2">Possible Careers:</p>
              </div>
              <div className="d-flex flex-wrap gap-2 mt-2">
                {program.career.map((careers) => (
                  <Badge
                    key={careers}
                    className="border border-secondary-subtle rounded-pill fw-normal text-primary"
                    bg="primary-subtle"
                  >
                    {careers}
                  </Badge>
                ))}
              </div>
            </Col>
            <Col sm={12} md={8} className="d-flex flex-column h-100">
              <p className="fw-bold fs-8 mt-3 mt-md-0 mb-2">
                Universities Offering This Program:
              </p>

              <div className="rounded p-2 fs-7 h-100 bg-light overflow-auto program-universities-list">
                <ul className="mb-0">
                  {(program.universities ?? []).map((university) => (
                    <li key={university.id}>
                      {university.name} ({university.city})
                    </li>
                  ))}
                </ul>
              </div>
            </Col>
          </Row>
        </div>
      ))}
      {programs.length === 0 && (
        <p className="text-center text-muted">No programs found.</p>
      )}
    </div>
  );
}

export default ProgramsList;
