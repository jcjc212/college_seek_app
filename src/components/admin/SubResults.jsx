import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { submissions } from "../../mockData";
import "../../Student.css";
import { Row, Col, Container, Form, Button } from "react-bootstrap";
import EmailAddress from "../common/EmailAddress";
import { SendButton } from "../common/seekappButton";
import ProgramResult from "../student/programResult";
import UniversityResult from "../student/universityResult";
import Filter from "../common/Filter";
import { RetakeButton } from "../common/seekappButton";

function SubResults() {
  const [selectedProgram, setSelectedProgram] = useState(null);
  return (
    <Container className="py-4 px-5">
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

      <Row className="d-flex justify-content-center align-items-stretch p-3 text-start">
        <Col>
          <div className="mb-3">
            <h3>Programs</h3>
          </div>
          <div>
            <ProgramResult onSelectProgram={setSelectedProgram} />
          </div>
        </Col>
        <Col>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <h3>Universities</h3>
            <Filter />
          </div>
          <div className="border m-2">
            {selectedProgram && <UniversityResult program={selectedProgram} />}
          </div>
        </Col>
      </Row>
    </Container>
  );
}

export default SubResults;
