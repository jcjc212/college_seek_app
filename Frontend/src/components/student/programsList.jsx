import React from "react";
import "../../Student.css";
import { Row, Col, Badge } from "react-bootstrap";

function ProgramsList({programs}) {
    
  return (
    <div className="pt-3">
      {programs.map((program) => (
          <div
            key={program.id}
            className="mb-3 border border-primary-subtle text-start p-4 rounded bg-white"
          >
            <Row>
              <Col sm={12} md={6}>
                <div>
                  <h6 className="fw-bold text-primary">{program.name}</h6>
                </div>
                <div>
                  <p className="fs-7 fw-bold">Possible Careers:</p>
                </div>
                <div className="d-flex flex-wrap gap-2 mt-2">
                  {program.career.map((careers) => (
                    <Badge
                      key={careers}
                      className="border border-secondary rounded-pill text-primary"
                      bg="primary-subtle"
                    >
                      {careers}
                    </Badge>
                  ))}
                </div>
              </Col>
              <Col>
                <p className="fw-bold fs-7 mt-3 mt-md-0 mb-2">
                  Universities Offering This Program:
                </p>
                <ul className="mb-0">
                  {(program.universities ?? []).map((university) => (
                    <li key={university.id}>{university.name} ({university.city})</li>
                  ))}
                </ul>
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
