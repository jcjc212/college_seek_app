import React from "react";
import "../../Student.css";
import { Row, Col, Button } from "react-bootstrap";

function UniversitiesList({ universities, programs }) {
  const sortedUniversities = [...universities].sort((a, b) =>
    (a.name || "").localeCompare(b.name || "", undefined, {
      sensitivity: "base",
    }),
  );

  return (
    <div className="mt-3">
      {sortedUniversities.map((university) => {
        const fullAddress = [
          university.address,
          university.barangay,
          university.city,
          university.province,
        ]
          .filter(Boolean)
          .join(", ");

        const hasMinTuition =
          university.min_tuition !== null &&
          university.min_tuition !== undefined &&
          university.min_tuition !== "";
        const hasMaxTuition =
          university.max_tuition !== null &&
          university.max_tuition !== undefined &&
          university.max_tuition !== "";

        const admissionLink = university.admission_requirements?.trim() || "";

        return (
          <div
            key={university.id}
            className="mb-3 border border-primary-subtle bg-white rounded text-start p-4 university-card"
          >
            <Row className="h-100">
              <Col sm={12} md={5}>
                <h4 className="text-primary fw-bold mb-3">{university.name}</h4>

                {fullAddress && (
                  <p className="fs-7 d-flex align-items-center gap-2 mb-2">
                    <i className="bi bi-geo-alt-fill text-primary flex-shrink-0 mt-1" />
                    <span>{fullAddress}</span>
                  </p>
                )}

                {(hasMinTuition || hasMaxTuition) && (
                  <p className="fs-7 d-flex align-items-center gap-2 mb-2">
                    <i className="bi bi-cash-stack text-primary flex-shrink-0" />
                    <span>
                      {hasMinTuition && hasMaxTuition
                        ? `${university.min_tuition} - ${university.max_tuition}`
                        : hasMinTuition
                          ? university.min_tuition
                          : university.max_tuition}
                    </span>
                  </p>
                )}

                {university.contact?.trim() && (
                  <p className="fs-7 d-flex align-items-center gap-2 mb-2">
                    <i className="bi bi-telephone-fill text-primary flex-shrink-0" />
                    <span>{university.contact}</span>
                  </p>
                )}

                {university.website?.trim() && (
                  <p className="fs-7 d-flex align-items-center gap-2 mb-2">
                    <i className="bi bi-globe text-primary flex-shrink-0" />
                    <span>{university.website}</span>
                  </p>
                )}

                {university.facebook?.trim() && (
                  <p className="fs-7 d-flex align-items-center gap-2 mb-2">
                    <i className="bi bi-facebook text-primary flex-shrink-0" />
                    <span>{university.facebook}</span>
                  </p>
                )}

                {admissionLink && (
                  <div className="mt-3">
                    <Button
                      href={admissionLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="outline-primary"
                      size="sm"
                    >
                      Admission Details
                    </Button>
                  </div>
                )}
              </Col>

              <Col className="ms-md-5 h-100" sm={12} md={4}>
                <p className="fw-bold fs-7">Programs Offered:</p>
                <div className="rounded p-2 h-75 overflow-auto bg-light">
                  <ul className="fs-7">
                    {university.programs?.map((program, index) => (
                      <li key={index}>{program}</li>
                    ))}
                  </ul>
                </div>
              </Col>
            </Row>
          </div>
        );
      })}

      {sortedUniversities.length === 0 && (
        <p className="text-center text-muted">No universities found.</p>
      )}
    </div>
  );
}

export default UniversitiesList;
