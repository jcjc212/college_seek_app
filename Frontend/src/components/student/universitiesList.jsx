import React from "react";
import "../../Student.css";
import { Form, Row, Col } from "react-bootstrap";

function UniversitiesList({ universities, programs }) {

  return (
    <div className="mt-3">
      {universities.map((university) => {
         const requirements = (university.admission_requirements || "")
          .split("\n")
          .map((r) => r.trim())
          .filter(Boolean);


        return (
          <div
            key={university.id}
            className="mb-3 border border-primary-subtle bg-white rounded text-start p-4"
          >
            <Row>
              <Col sm={12} md={6}>
                <h3 className="text-primary fw-bold">{university.name}</h3>
                <p className="fs-7">
                  {university.address}, {university.barangay},{" "}
                  {university.city}
                </p>
                <p className="fs-7">
                  Tuition Fee: {university.min_tuition} -{" "}
                  {university.max_tuition}
                </p>
                <hr></hr>

                <p className="fw-bold fs-7">Admission Requirements:</p>
                {requirements.length > 0 ? (
                  <ul className="fs-7">
                    {requirements.map((req, index) => (
                      <li key={index}>{req}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="fs-7">No admission requirements specified.</p>
                )}

                <p className="fs-7">
                  <b className="fs-7">Scholarships: </b>
                  {university.scholarship_available ? "✓" : "X"}
                </p>
              </Col>

              <Col className="ms-md-5 mt-4">
                <p className="fw-bold fs-7">Programs Offered:</p>
                  <ul className="fs-7">
                    {university.programs?.map((program, index) => (

                      <li key={index}>{program}</li>
                    ))}
                  </ul>
              </Col>
            </Row>
          </div>
        );
      })}

      {universities.length === 0 && (
        <p className="text-center text-muted">No universities found.</p>
      )}
    </div>
  );
}

export default UniversitiesList;
