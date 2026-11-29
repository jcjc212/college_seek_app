import React, { useState } from "react";
import { Form, Col, Row, Button, Collapse } from "react-bootstrap";

function UniversityResult({
  program,
  selectedLocation,
  minTuition,
  maxTuition,
}) {
  const [openId, setOpenId] = useState(null);

  const universityList = (program?.universities ?? []).filter((university) => {
    const matchesLocation =
      selectedLocation.length > 0
      ? selectedLocation.includes(university.city)
      : true;

    const matchesTuition =
      (minTuition !== ""
        ? (university.min_tuition ?? 0) >= Number(minTuition)
        : true) &&
      (maxTuition !== ""
        ? (university.max_tuition ?? 0) <= Number(maxTuition)
        : true);
    return matchesLocation && matchesTuition;
  });

  return (
    <div className="border border-secondary-subtle p-3 bg-white rounded overflow-auto scroll h-100">
     {universityList.length === 0 && (
        <p className="text-center text-muted">No universities found.</p>
      )}

      {universityList.map((university) => {
        const requirements = Array.isArray(university.admission_requirements)
          ? university.admission_requirements
          : [];
        const address = [university.address, university.barangay, university.city]
          .filter(Boolean)
          .join(", ");

        return (
          <div
            key={university.id}
            className="mb-3 border border-secondary-subtle rounded p-3 bg-primary-subtle"
          >
            <Row className="d-flex flex-md-nowrap justify-content-between gap-md-2 gap-1 gap-md-0 align-items-start">
              <Col xs={12} md style={{ minWidth: 0 }}>
                <p className="fw-bold fs-5">{university.name}</p>
              </Col>
              <Col
                xs="auto"
                className="d-flex gap-1 align-items-center mb-1 mb-md-0"
              >
                {university.facebook && (
                  <Button
                    className="fs-4 icon-btn border-0 p-0 lh-1 d-inline-flex align-items-center justify-content-center"
                    variant="icon-transparent"
                    href={university.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <i className="bi bi-facebook d-flex"></i>
                  </Button>
                )}

                {university.website && (
                  <Button
                    href={university.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="primary"
                    size="sm"
                    className="text-white rounded-pill fs-8 px-2 py-0 lh-1 d-flex align-items-center justify-content-center small-btn"
                  >
                    View Website
                  </Button>
                )}
              </Col>
            </Row>

            {address && <p className="fs-7 text-break">{address}</p>}
            <p className="fs-7 text-break">
              Tuition Fee: ₱{university.min_tuition ?? 0} - ₱
              {university.max_tuition ?? 0}
            </p>
            {university.email && (
              <p className="fs-7 text-break">Email: {university.email}</p>
            )}
            {university.phone && (
              <p className="fs-7 text-break">Phone: {university.phone}</p>
            )}

            <Button
              onClick={() =>
                setOpenId(openId === university.id ? null : university.id)
              }
              aria-controls={`admission-${university.id}`}
              aria-expanded={openId === university.id}
              className="mt-2 w-100 fs-7"
              variant="transparent"
            >
              View Admission
            </Button>

            <Collapse in={openId === university.id}>
              <div
                id={`admission-${university.id}`}
                className="border border-secondary-subtle p-3 mt-2 rounded bg-white"
              >
                <p>Admission Details</p>
                <ul>
                  <li>
                    Requirements:
                    {requirements.length > 0 ? (
                      <ul>
                        {requirements.map((requirement) => (
                          <li key={requirement}>{requirement}</li>
                        ))}
                      </ul>
                    ) : (
                      " Not specified"
                    )}
                  </li>
                  <li>
                    Scholarships:{" "}
                    {university.scholarship_available
                      ? "Yes, the university offers scholarships"
                      : "No, the university doesn't offer any scholarships"}
                  </li>
                </ul>
              </div>
            </Collapse>
          </div>
        );
      })}
    </div>
  );
}

export default UniversityResult;

