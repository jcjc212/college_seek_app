import React from "react";
import "../../Student.css";
import { Row, Col, Badge } from "react-bootstrap";
import { universities } from "../../mockData.jsx";

function ProgramsList({ programs }) {
  const program = programs[0];

  return (
    <div className="pt-3">
      {programs.map((program2) => {
        const universitiesOfferingProgram = program2.universityIds
          .map((id) => universities.find((university) => university.id === id))
          .filter(Boolean);

        return (
          <div
            key={program2.id}
            className="mb-3 border border-primary-subtle text-start p-4 rounded bg-white"
          >
            <Row>
              <Col sm={12} md={6}>
                <div>
                  <h6 className="fw-bold text-primary">{program2.name}</h6>
                </div>
                <div>
                  <p className="fs-7 fw-bold">Possible Careers:</p>
                </div>
                <div className="d-flex flex-wrap gap-2 mt-2">
                  {program2.careers.map((career) => (
                    <Badge
                      key={career}
                      className="border border-secondary rounded-pill text-primary"
                      bg="primary-subtle"
                    >
                      {career}
                    </Badge>
                  ))}
                </div>
              </Col>
              <Col>
                <p className="fw-bold fs-7 mt-3 mt-md-0 mb-2">
                  Universities Offering This Program:
                </p>
                <ul className="mb-0">
                  {universitiesOfferingProgram.map((university) => (
                    <li key={university.id}>{university.name}</li>
                  ))}
                </ul>
              </Col>
            </Row>
          </div>
        );
      })}

      {programs.length === 0 && (
        <p className="text-center text-muted">No programs found.</p>
      )}
    </div>
  );
}

export default ProgramsList;
