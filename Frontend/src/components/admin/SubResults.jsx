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
  const [mapMode, setMapMode] = useState(false);

  useEffect(() => {
    setMeta(null);
    setResult(null);
    setError("");
    setSelectedProgram(null);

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
    <Container className="py-4 px-md-5 px-3 vh-100 overflow-scroll">
      <Row className="text-start text-primary mb-4">
        <div className="d-flex gap-2 mb-3 align-items-center">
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

          <p className="d-flex justify-content-start admin-subheading ml-2">
            {formatDate(meta.date_submitted)}
            {meta.strand && ` · ${meta.strand}`}
          </p>
        </div>
        <hr className="w-100 my-0 divider" />
      </Row>

      <Row className="px-md-5 px-2">
        <RiasecGraph results={result.riasec} />
      </Row>

      <Row className="d-flex justify-content-center gap-5 gap-md-0 align-items-stretch py-5 px-md-5 pt-3 text-start h-90">
        <Col className="h-100">
          <div className="mb-3">
            <h4 className="fw-semibold text-primary">Programs</h4>
          </div>
          <div className="h-100 overflow-auto scroll px-1">
            <ProgramResult
              programs={result.programs}
              onSelectProgram={setSelectedProgram}
              selectedProgram={selectedProgram}
            />
          </div>
        </Col>
        <Col md={8} className="h-100">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="fw-semibold text-primary">Universities</h4>
            <div className="d-flex align-items-center gap-2">
              <Button
                variant="primary"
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
          <div className="m-2 h-100 overflow-hidden">
            {selectedProgram && (
              <UniversityResult
                program={selectedProgram}
                selectedLocation={selectedLocation}
                selectedType={selectedType}
                setSelectedType={setSelectedType}
                mapMode={mapMode}
              />
            )}
          </div>
        </Col>
      </Row>
    </Container>
  );
}

export default SubResults;
