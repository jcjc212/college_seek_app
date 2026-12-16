import "../../Student.css";
import { Row, Col, Button } from "react-bootstrap";
import React, { useMemo, useEffect, useRef, useState } from "react";
import LoadingSpinner from "../common/LoadingSpinner";

const FILTER_MS = 380;
const parseContactList = (value) => {
  if (!value) return [];
  const items = Array.isArray(value) ? value : String(value).split(/[,;|\n]+/);
  return items.map((item) => String(item).trim()).filter(Boolean);
};

function toUrl(value) {
  const text = (value || "").trim();
  if (!text) return "";
  return /^https?:\/\//i.test(text) ? text : `https://${text}`;
}

function removeHttps(value) {
  return (value || "").trim().replace(/^(https?:\/\/)?(www\.)?/i, "");
}

function getInitialLetter(name) {
  const firstChar = (name || "").trim().charAt(0).toUpperCase();
  return /[A-Z]/.test(firstChar) ? firstChar : "#";
}
const TOTAL_UNIVERSITIES = 48;

function UniversitiesList({ universities, registerLetterRef }) {
  const [isFiltering, setIsFiltering] = useState(false);
  const isFirstRender = useRef(true);

  const sortedUniversities = useMemo(() => {
    return [...universities].sort((a, b) =>
      (a.name || "").localeCompare(b.name || "", undefined, {
        sensitivity: "base",
      }),
    );
  }, [universities]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    setIsFiltering(true);
    const timer = setTimeout(() => {
      setIsFiltering(false);
    }, FILTER_MS);

    return () => clearTimeout(timer);
  }, [universities]);

  const firstIndexByLetter = useMemo(() => {
    const map = {};
    sortedUniversities.forEach((uni, i) => {
      const letter = getInitialLetter(uni.name);
      if (map[letter] === undefined) {
        map[letter] = i;
      }
    });
    return map;
  }, [sortedUniversities]);

  return (
    <div className="mt-3">
      <p className="text-start text-muted fs-7 mb-3">
        Showing {sortedUniversities.length} of {TOTAL_UNIVERSITIES} universities
      </p>

      {isFiltering ? (
        <div className="d-flex justify-content-center mt-2 mb-4">
          <LoadingSpinner
            message="Updating universities..."
            fullScreen={false}
          />
        </div>
      ) : (
        sortedUniversities.map((university, i) => {
          const letter = getInitialLetter(university.name);
          const isFirstForLetter = firstIndexByLetter[letter] === i;

          const fullAddress = [
            university.address,
            university.barangay,
            university.city,
            university.province,
          ]
            .filter(Boolean)
            .join(", ");

          const admissionLink = university.admission_requirements?.trim() || "";
          const emailList = parseContactList(university.email);
          const formattedPhone = parseContactList(
            university.phone ?? university.contact,
          ).join(" / ");
          return (
            <div
              key={university.id}
              ref={
                isFirstForLetter && registerLetterRef
                  ? (el) => registerLetterRef(letter, el)
                  : null
              }
              data-letter={letter}
              style={{ scrollMarginTop: "5.5rem" }}
              className="mb-3 border border-primary-subtle bg-white rounded text-start p-4 university-card"
            >
              <Row className="h-100">
                <Col sm={12} md={7}>
                  <h4 className="text-primary fw-bold mb-3">
                    {university.name}
                  </h4>

                  {fullAddress && (
                    <p className="fs-7 d-flex align-items-center gap-2 mb-2">
                      <i className="bi bi-geo-alt-fill text-primary flex-shrink-0 mt-1" />
                      <span>{fullAddress}</span>
                    </p>
                  )}

                  {university.type?.trim() && (
                    <p className="fs-7 d-flex align-items-center gap-2 mb-2">
                      <i className="bi bi-building-fill text-primary flex-shrink-0" />
                      <span>{university.type}</span>
                    </p>
                  )}

                  {formattedPhone && (
                    <p className="fs-7 d-flex align-items-center gap-2 mb-2">
                      <i className="bi bi-telephone-fill text-primary flex-shrink-0" />
                      <span>{formattedPhone}</span>
                    </p>
                  )}

                  {emailList.length > 0 && (
                    <p className="fs-7 d-flex align-items-center gap-2 mb-2 text-break">
                      <i className="bi bi-envelope-fill text-primary flex-shrink-0" />
                      <span>
                        {emailList.map((email, index) => (
                          <React.Fragment key={email}>
                            {index > 0 && " / "}
                            <a
                              href={`mailto:${email}`}
                              className="text-primary text-decoration-none"
                            >
                              {email}
                            </a>
                          </React.Fragment>
                        ))}
                      </span>
                    </p>
                  )}

                  {university.facebook?.trim() && (
                    <p className="fs-7 d-flex align-items-center gap-2 mb-2 text-break">
                      <i className="bi bi-facebook text-primary flex-shrink-0" />
                      <a
                        href={toUrl(university.facebook)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary text-decoration-none"
                      >
                        {removeHttps(university.facebook)}
                      </a>
                    </p>
                  )}

                  {university.website?.trim() && (
                    <p className="fs-7 d-flex align-items-center gap-2 mb-2 text-break">
                      <i className="bi bi-globe text-primary flex-shrink-0" />
                      <a
                        href={toUrl(university.website)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary text-decoration-none"
                      >
                        {removeHttps(university.website)}
                      </a>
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
        })
      )}

      {!isFiltering && sortedUniversities.length === 0 && (
        <p className="text-center text-muted">No universities found.</p>
      )}
    </div>
  );
}

export default UniversitiesList;
