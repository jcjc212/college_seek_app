import React from "react";
import "../../Student.css";
import { Form, Col, Row, Button, Collapse } from "react-bootstrap";
import { universities } from "../../mockData.jsx";
import { useState } from "react";

function UniversityResult({
  program,
  selectedLocation,
  minTuition,
  maxTuition,
}) {
  const [openId, setOpenId] = useState(null);

  const universityList = program
    ? program.universityIds
        .map((id) => universities.find((university) => university.id === id))
        .filter((university) => {
          const matchesLocation =
            selectedLocation.length > 0
              ? selectedLocation.includes(university.city)
              : true;
          const matchesTuition =
            (minTuition !== ""
              ? university.minTuition >= Number(minTuition)
              : true) &&
            (maxTuition !== ""
              ? university.maxTuition <= Number(maxTuition)
              : true);

          return matchesLocation && matchesTuition;
        })
    : [];
  return (
    <div className="border border-secondary-subtle p-3 bg-white rounded overflow-auto scroll h-100">
      {universityList.map((university, index) => (
        <div
          key={index}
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
              <Button
                className="fs-4 icon-btn border-0 p-0 lh-1 d-inline-flex align-items-center justify-content-center"
                variant="icon-transparent"
                href={university.facebook}
                target="_blank"
                rel="noopener noreferrer"
              >
                <i class="bi bi-facebook d-flex"></i>
              </Button>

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
            </Col>
          </Row>

          <p className="fs-7 text-break">
            {university.address}, {university.barangay}, {university.city}
          </p>
          <p className="fs-7 text-break">
            Tuition Fee: ₱{university.minTuition} - ₱{university.maxTuition}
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
            View Admission {openId === university.id}
          </Button>

          <Collapse in={openId === university.id}>
            <div
              id={`admission-${university.id}`}
              className="border border-secondary-subtle p-3 mt-2 rounded bg-white"
            >
              <p>Admission Details </p>
              <ul>
                <li>Admission Period: {university.admissionPeriod}</li>
                <li>
                  Requirements:
                  <ul>
                    {university.admissionRequirements.map((requirement) => (
                      <li key={requirement}>{requirement}</li>
                    ))}
                  </ul>
                </li>
                <li>
                  Scholarships:{" "}
                  {university.scholarshipAvailable
                    ? "Yes, the university offers scholarships"
                    : "No, the univeristy doesn't offer any scholarships"}
                </li>
              </ul>
            </div>
          </Collapse>
        </div>
      ))}
    </div>
  );
}

export default UniversityResult;
