import React from "react";
import { Col, Row, Button } from "react-bootstrap";

const hasTuitionValue = (val) =>
  val !== null && val !== undefined && String(val).trim() !== "";

const formatTuitionRange = (min, max) => {
  const hasMin = hasTuitionValue(min);
  const hasMax = hasTuitionValue(max);

  if (!hasMin && !hasMax) return "Not specified";
  if (hasMin && hasMax) return `₱${min} - ₱${max}`;
  if (hasMin) return `₱${min}`;
  return `₱${max}`;
};

function UniversityResult({
  program,
  selectedLocation,
  minTuition,
  maxTuition,
}) {
  const universityList = (program?.universities ?? []).filter((university) => {
    const matchesLocation =
      selectedLocation.length > 0
        ? selectedLocation.includes(university.city)
        : true;

    const hasMin = hasTuitionValue(university.min_tuition);
    const hasMax = hasTuitionValue(university.max_tuition);

    const matchesTuition =
      (minTuition !== ""
        ? hasMin && Number(university.min_tuition) >= Number(minTuition)
        : true) &&
      (maxTuition !== ""
        ? hasMax && Number(university.max_tuition) <= Number(maxTuition)
        : true);

    return matchesLocation && matchesTuition;
  });

  return (
    <div className="border border-secondary-subtle p-3 bg-white rounded overflow-auto scroll h-100">
      {universityList.length === 0 && (
        <p className="text-center text-muted">No universities found.</p>
      )}

      {universityList.map((university) => {
        const address = [
          university.address,
          university.barangay,
          university.city,
        ]
          .filter(Boolean)
          .join(", ");

        return (
          <div
            key={university.id}
            className="mb-3 border border-secondary-subtle rounded p-3 bg-primary-subtle"
          >
            <Row className="d-flex flex-lg-nowrap justify-content-between gap-lg-2 gap-1 align-items-start mb-2">
              <Col xs={12} lg style={{ minWidth: 0 }}>
                <p className="fw-bold fs-5 mb-0">{university.name}</p>
              </Col>
              <Col
                xs="auto"
                className="d-flex gap-2 align-items-center mb-1 mb-lg-0"
              >
                {university.facebook && (
                  <Button
                    href={university.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outline-primary"
                    size="sm"
                    className=" rounded-pill px-2 py-1 lh-1 fs-8 small-btn d-inline-flex align-items-center justify-content-center"
                  >
                    Facebook
                  </Button>
                )}

                {university.website && (
                  <Button
                    href={university.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outline-primary"
                    size="sm"
                    className=" rounded-pill px-2 py-1 lh-1 fs-8 small-btn d-inline-flex align-items-center justify-content-center"
                  >
                    Website
                  </Button>
                )}
              </Col>
            </Row>

            <p className="fs-7 text-break mb-2">
              <span className="fw-bold text-primary">Address:</span>{" "}
              {address || "Not specified"}
            </p>

            <p className="fs-7 text-break mb-2">
              <span className="fw-bold text-primary">Tuition Fee:</span>{" "}
              {formatTuitionRange(
                university.min_tuition,
                university.max_tuition,
              )}
            </p>

            {university.email && (
              <p className="fs-7 text-break mb-2">
                <span className="fw-bold text-primary">Email:</span>{" "}
                {university.email}
              </p>
            )}

            {university.phone && (
              <p className="fs-7 text-break mb-0">
                <span className="fw-bold text-primary">Phone:</span>{" "}
                {university.phone}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default UniversityResult;
