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
import { RetakeButton } from "../common/seekappButton";

function SubResults() {
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState([]);
  const [minTuition, setMinTuition] = useState("");
  const [maxTuition, setMaxTuition] = useState("");

  return (
    <Container className="py-4 px-5 vh-100 overflow-scroll">
      <Row className="text-start text-primary">
        <div className="d-flex gap-1 flex-column mb-3">
          <h5 className="d-flex justify-content-start admin-heading m-0">
            RS-0820-001
          </h5>
          <p className="d-flex justify-content-start admin-subheading">
            Date Created: August 20, 2026
          </p>
        </div>
        <hr className="w-100 my-0 divider" />
      </Row>

      <Row className="d-flex justify-content-center align-items-stretch py-5 pt-3 text-start h-90">
        <Col className="h-100">
          <div className="mb-3">
            <h3>Programs</h3>
          </div>
          <div className="h-100 overflow-auto scroll px-1">
            <ProgramResult onSelectProgram={setSelectedProgram} />
          </div>
        </Col>
        <Col md={8} className="h-100">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h3>Universities</h3>
            <UniversityFilter
              selectedLocation={selectedLocation}
              setSelectedLocation={setSelectedLocation}
              minTuition={minTuition}
              setMinTuition={setMinTuition}
              maxTuition={maxTuition}
              setMaxTuition={setMaxTuition}
            />
          </div>
          <div className="border m-2 h-100 overflow-hidden">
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
