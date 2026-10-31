import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { submissions, universities } from "../../mockData";
import "../../Student.css";
import { Row, Col, Container, Form, Button } from "react-bootstrap";
import EmailAddress from "../common/EmailAddress";
import { SendButton } from "../common/seekappButton";
import ProgramResult from "../student/programResult";
import UniversityResult from "../student/universityResult";
import UniversityFilter from "../common/UniversityFilter";
import RiasecResults from "../common/RiasecResults";
import { RetakeButton } from "../common/seekappButton";

function SubResults() {
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState([]);
  const [minTuition, setMinTuition] = useState("");
  const [maxTuition, setMaxTuition] = useState("");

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
            {" "}
            <i class="bi bi-arrow-left"></i>
          </Button>

          <h6 className="d-flex justify-content-start admin-heading m-0">
            RS-0820-001
          </h6>

          <p className="d-flex justify-content-start admin-subheading ml-2">
            August 20, 2026
          </p>
        </div>
        <hr className="w-100 my-0 divider" />
      </Row>

      <RiasecResults />

      <Row className="d-flex justify-content-center gap-5 gap-md-0 align-items-stretch py-5 px-md-5 pt-3 text-start h-90">
        <Col className="h-100">
          <div className="mb-3">
            <h4 className="fw-semibold text-primary">Programs</h4>
          </div>
          <div className="h-100 overflow-auto scroll px-1">
            <ProgramResult
              onSelectProgram={setSelectedProgram}
              selectedProgram={selectedProgram}
            />
          </div>
        </Col>
        <Col md={8} className="h-100">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="fw-semibold text-primary">Universities</h4>
            <UniversityFilter
              selectedLocation={selectedLocation}
              setSelectedLocation={setSelectedLocation}
              minTuition={minTuition}
              setMinTuition={setMinTuition}
              maxTuition={maxTuition}
              setMaxTuition={setMaxTuition}
            />
          </div>
          <div className="m-2 h-100 overflow-hidden">
            {selectedProgram && (
              <UniversityResult
                program={selectedProgram}
                selectedLocation={selectedLocation}
                minTuition={minTuition}
                maxTuition={maxTuition}
              />
            )}
          </div>
        </Col>
      </Row>
    </Container>
  );
}

export default SubResults;
