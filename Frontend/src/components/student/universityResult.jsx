import React from "react";
import { Col, Row, Button } from "react-bootstrap";
import UniversityMap from "./UniversityMap";
import useHomeLocation from "../../utils/homeLocation";
import { distanceKm, formatKm } from "../../utils/geo";

const parseContactList = (value) => {
  if (!value) return [];
  const items = Array.isArray(value) ? value : String(value).split(/[,;|\n]+/);
  return items.map((item) => String(item).trim()).filter(Boolean);
};

function UniversityResult({
  program,
  selectedLocation = [],
  selectedType = [],
  mapMode = false,
}) {
  const [home, setHome] = useHomeLocation();

  const universityList = (program?.universities ?? []).filter((university) => {
    const matchesLocation =
      selectedLocation.length > 0
        ? selectedLocation.includes(university.city?.trim())
        : true;

    const matchesType =
      selectedType.length > 0
        ? selectedType.some(
            (t) =>
              t.trim().toLowerCase() ===
              (university.type || "").trim().toLowerCase(),
          )
        : true;

    return matchesLocation && matchesType;
  });

  if (mapMode) {
    return (
      <div className="border border-secondary-subtle bg-white rounded overflow-auto scroll h-100">
        <UniversityMap
          universities={universityList}
          home={home}
          onSetHome={setHome}
        />
      </div>
    );
  }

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

        const rawAdmission = university.admission_requirements;
        const admissionLink =
          typeof rawAdmission === "string"
            ? rawAdmission.trim()
            : rawAdmission && typeof rawAdmission !== "boolean"
              ? String(rawAdmission).trim()
              : "";
        const emailList = parseContactList(university.email);
        const formattedPhone = parseContactList(university.phone).join(" / ");

        return (
          <div
            key={university.id}
            className="mb-3 border border-secondary-subtle rounded p-3 bg-primary-subtle"
          >
            <Row className="d-flex flex-lg-nowrap justify-content-between gap-lg-2 gap-1 align-items-start">
              <Col xs={12} lg style={{ minWidth: 0 }}>
                <p className="fw-bold fs-5 mb-0">{university.name}</p>
              </Col>
              <Col
                xs="auto"
                className="d-none d-lg-flex gap-2 align-items-center mb-1 mb-lg-0"
              >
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
              </Col>
            </Row>

            <p className="fs-8 text-break mb-2 text-primary">
              <i className="bi bi-geo-alt-fill me-2"></i>
              {address || "Not specified"}
            </p>

            {university.type?.trim() && (
              <p className="fs-7 text-break mb-2">
                <span className="fw-bold text-primary">Type:</span>{" "}
                {university.type}
              </p>
            )}

            {emailList.length > 0 && (
              <p className="fs-7 text-break mb-2">
                <span className="fw-bold text-primary">Email:</span>{" "}
                {emailList.map((email, index) => (
                  <React.Fragment key={email}>
                    {index > 0 && " / "}
                    <a
                      href={`mailto:${email}`}
                      className="text-decoration-none text-reset"
                    >
                      {email}
                    </a>
                  </React.Fragment>
                ))}
              </p>
            )}

            {formattedPhone && (
              <p className="fs-7 text-break mb-0">
                <span className="fw-bold text-primary">Phone:</span>{" "}
                {formattedPhone}
              </p>
            )}

            {(university.facebook || university.website) && (
              <div className="d-flex d-lg-none flex-column gap-2 mt-3">
                {university.website && (
                  <Button
                    href={university.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outline-primary"
                    size="sm"
                    className="w-100 rounded-pill py-1 fs-8 small-btn d-inline-flex align-items-center justify-content-center"
                  >
                    Facebook
                  </Button>
                )}

                {university.facebook && (
                  <Button
                    href={university.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outline-primary"
                    size="sm"
                    className="w-100 rounded-pill py-1 fs-8 small-btn d-inline-flex align-items-center justify-content-center"
                  >
                    Website
                  </Button>
                )}
              </div>
            )}

            {admissionLink && (
              <div className="mt-2">
                <Button
                  href={admissionLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="outline-primary"
                  size="sm"
                  className="w-100 rounded-pill px-2 py-1 lh-1 fs-8 small-btn d-inline-flex align-items-center justify-content-center"
                >
                  Admission Details
                </Button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default UniversityResult;
