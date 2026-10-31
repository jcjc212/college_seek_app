import { Row, Col, Container, Form, Button } from "react-bootstrap";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import EmailAddress from "../../components/common/EmailAddress";
import { SendButton } from "../../components/common/seekappButton";
import ProgramResult from "../../components/student/programResult";
import UniversityResult from "../../components/student/universityResult";
import UniversityFilter from "../../components/common/UniversityFilter";
import { RetakeButton } from "../../components/common/seekappButton";
import RiasecPage from "../../components/common/RiasecPage";

function ResultPage() {
  const navigate = useNavigate();
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState([]);
  const [minTuition, setMinTuition] = useState("");
  const [maxTuition, setMaxTuition] = useState("");
  const [currentStep, setCurrentStep] = useState(0);
  const [showUniversities, setShowUniversities] = useState(false);

  const retakeAssessment = () => {
    navigate("/seek-my-college");
  };

  const handleSelectProgram = (program) => {
    setSelectedProgram(program);
    setShowUniversities(true);
    window.scrollTo(0, 0);
  };

  const handleBack = () => {
    setShowUniversities(false);
    window.scrollTo(0, 0);
  };

  const hideOnMobileUniView = showUniversities ? "d-none d-md-flex" : "";

  return (
    <Container className="vh-100">
      <Row
        className={`gap-4 d-flex justify-content-center align-items-stretch py-3 px-md-5 px-4 ${hideOnMobileUniView}`}
      >
        <Col
          className="bg-secondary-subtle text-white border border-primary-subtle rounded text-start"
          xs={12}
          md={5}
        >
          <div className="p-3 h-100">
            <p className="fw-bold">Result ID : </p>

            <p>
              Please take note of this Result ID. You will need it to access
              your results in the future.
            </p>

            <p>
              You may also share this ID with your guidance advocate if you
              would like additional guidance{" "}
            </p>
          </div>
        </Col>

        <Col
          className="bg-primary-subtle border border-primary-subtle rounded"
          xs={12}
          md={6}
        >
          <div className="p-3 text-center h-100 d-flex align-items-center justify-content-center flex-column">
            <p className="fw-bold fs-5 mb-1">Receive a copy of your results</p>
            <p className="text-muted small">
              Enter your email address to receive a copy of your results
            </p>
            <br></br>
            <div className="d-flex justify-content-center gap-2">
              <EmailAddress></EmailAddress>
              <SendButton></SendButton>
            </div>
          </div>
        </Col>
      </Row>
      <Row className={`px-md-5 px-2 ${hideOnMobileUniView}`}>
        <RiasecPage />
      </Row>

      <Row className="d-flex justify-content-center align-items-stretch p-md-5 p-2 text-start h-90">
        <Col className={`h-100 ${showUniversities ? "d-none d-md-block" : ""}`}>
          <div className="mb-3 px-2">
            <h3>Programs</h3>
          </div>
          <div className="h-100 overflow-scroll px-1">
            <ProgramResult
              onSelectProgram={handleSelectProgram}
              selectedProgram={selectedProgram}
            />
          </div>
        </Col>
        <Col
          md={8}
          className={`h-100 ${showUniversities ? "" : "d-none d-md-block"}`}
        >
          <Button
            variant="outline-primary"
            size="sm"
            className="d-md-none mb-3 border-0"
            onClick={handleBack}
          >
            ← Back to Programs
          </Button>
          <div className="d-flex justify-content-between align-items-center mb-3 px-2">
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
          <div className="border m-2 h-100 overflow-auto scroll">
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

      <div
        className={`d-flex flex-wrap justify-content-center align-items-center mt-5 text-white ${showUniversities ? "d-none d-md-flex" : ""}`}
      >
        <h6>
          <b>Disclaimer:</b> The information provided in this result is for
          informational purposes only and does not constitute a guarantee of
          admission or any other commitment by the universities.
        </h6>
        <RetakeButton retakeAssessment={retakeAssessment} />
      </div>
    </Container>
  );
}

export default ResultPage;
