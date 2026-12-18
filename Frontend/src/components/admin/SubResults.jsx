import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Row, Col, Container, Button } from "react-bootstrap";
import { adminFetch } from "../../utils/api";
import "../../Student.css";
import ProgramResult from "../student/programResult";
import UniversityResult from "../student/universityResult";
import UniversityFilter from "../common/UniversityFilter";
import { RiasecGraph } from "../common/RiasecInfo";
import LoadingSpinner from "../common/LoadingSpinner";

const BASE = import.meta.env.VITE_DJANGO_BASE_URL;

const formatDate = (isoDate) =>
  new Date(`${isoDate}T00:00:00`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

function SubResults() {
  const { id } = useParams();
  const [meta, setMeta] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState([]);
  const [selectedType, setSelectedType] = useState([]);
  const [showUniversities, setShowUniversities] = useState(false);
  const [mapMode, setMapMode] = useState(false);

  const handleSelectProgram = (program) => {
    setSelectedProgram(program);
    setShowUniversities(true);
    if (window.innerWidth < 992) {
      window.scrollTo(0, 0);
    }
  };

  const handleBack = () => {
    setShowUniversities(false);
    window.scrollTo(0, 0);
  };

  const hideOnMobileUniView = showUniversities ? "d-none d-lg-flex" : "";

  useEffect(() => {
    setMeta(null);
    setResult(null);
    setError("");
    setSelectedProgram(null);
    setShowUniversities(false);
    setMapMode(false);

    Promise.all([
      adminFetch(`/admin/submissions/${id}/`),
      fetch(`${BASE}/results/${id}/`),
    ])
      .then(async ([metaRes, resultRes]) => {
        if (metaRes.status === 404 || resultRes.status === 404) {
          throw new Error("Result not found.");
        }
        if (!metaRes.ok || !resultRes.ok) {
          throw new Error("Could not load this result.");
        }
        setMeta(await metaRes.json());
        setResult(await resultRes.json());
      })
      .catch((err) => {
        console.error("Failed to load result:", err);
        setError(err.message);
      });
  }, [id]);

  if (error) return <p className="text-center text-danger mt-5">{error}</p>;
  if (!meta || !result)
    return <LoadingSpinner message="Loading results..." fullScreen={true} />;

  return (
    <Container className="min-vh-100 py-4 px-md-5 px-3">
      {/* Admin Header */}
      <Row className={`text-start text-primary mb-4 ${hideOnMobileUniView}`}>
        <div className="d-flex flex-wrap gap-2 mb-3 align-items-center">
          <Button
            onClick={() => window.history.back()}
            variant="transparent"
            className="me-2"
            size="md"
          >
            <i className="bi bi-arrow-left"></i>
          </Button>

          <h6 className="d-flex justify-content-start admin-heading m-0">
            {meta.result_id}
          </h6>

          <p className="d-flex justify-content-start admin-subheading mb-0 ms-2">
            {formatDate(meta.date_submitted)}
            {meta.strand && ` · ${meta.strand}`}
          </p>
        </div>
        <hr className="w-100 my-0 divider" />
      </Row>

      {/* RIASEC Graph */}
      <Row className={`px-md-5 px-2 ${hideOnMobileUniView}`}>
        <Col xs={12}>
          <RiasecGraph results={result.riasec} />
        </Col>
      </Row>

      {/* Programs & Universities Split Layout */}
      <Row className="d-flex justify-content-center align-items-stretch p-md-5 p-2 text-start h-90 results-split-row">
        <Col
          xs={12}
          lg={4}
          className={`h-100 ${showUniversities ? "d-none d-lg-block" : ""}`}
        >
          <div className="mb-3 px-2">
            <h3 className="fw-semibold text-primary">Programs</h3>
            <p className="text-muted small mb-0 d-lg-none">
              Select program to view universities offering it.
            </p>
          </div>
          <div className="h-100 overflow-scroll px-1">
            <ProgramResult
              programs={result.programs}
              onSelectProgram={handleSelectProgram}
              selectedProgram={selectedProgram}
            />
          </div>
        </Col>

        <Col
          xs={12}
          lg={8}
          className={`h-100 ${showUniversities ? "" : "d-none d-lg-block"}`}
        >
          <Button
            variant="outline-primary"
            size="md"
            className="d-lg-none mb-3 border-0"
            onClick={handleBack}
          >
            <span>
              <i className="bi bi-chevron-left"></i>
            </span>
            Back to Programs
          </Button>

          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 px-2">
            <div>
              <h3 className="fw-semibold text-primary mb-0">Universities</h3>
              {selectedProgram && (
                <p className="text-muted small mb-0 mt-2 d-lg-none">
                  <span className="fw-semibold text-primary">
                    {selectedProgram.name || selectedProgram.program_name}
                  </span>
                </p>
              )}
            </div>

            <div className="d-flex align-items-center gap-2">
              <Button
                variant="brand"
                size="sm"
                onClick={() => setMapMode((prev) => !prev)}
              >
                {mapMode ? "View List" : "View Map"}
              </Button>
              <UniversityFilter
                selectedLocation={selectedLocation}
                setSelectedLocation={setSelectedLocation}
                selectedType={selectedType}
                setSelectedType={setSelectedType}
              />
            </div>
          </div>

          <div className="border rounded m-2 h-100 overflow-auto scroll">
            {selectedProgram ? (
              <UniversityResult
                program={selectedProgram}
                selectedLocation={selectedLocation}
                selectedType={selectedType}
                setSelectedType={setSelectedType}
                mapMode={mapMode}
              />
            ) : (
              <div className="h-100 d-flex flex-column align-items-center bg-white justify-content-center text-center p-4 text-muted">
                <p className="fw-semibold text-primary mb-1">
                  Select a program to see universities
                </p>
                <p className="small mb-0">
                  Choose any recommended program on the left to view schools
                  that offer it.
                </p>
              </div>
            )}
          </div>
        </Col>
      </Row>
    </Container>
  );
}

export default SubResults;
