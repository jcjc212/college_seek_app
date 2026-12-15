import React from "react";
import "../../../Student.css";
import { Container } from "react-bootstrap";
import { NextButton, BackButton } from "../../common/seekappButton";

function AcademicInstruction({ onNext, onBack, isFirstStep, isLastStep }) {
  return (
    <Container className="px-4 px-md-0">
      <div className="bg-white border border-primary-subtle mx-auto m-3 w-md-75 p-md-5 p-4 text-start rounded">
        <div>
          <h3 className="text-primary-emphasis">Academic Information</h3>
        </div>
        <div>
          <p className="fs-7 md-fs-6">
            Provide information about your Senior High School academic
            background. Select your Senior High School strand and enter the
            grades you received in your core, applied, and specialized subjects.
          </p>
        </div>

        <div className="mt-3 fs-7 md-fs-6">
          <ul>
            <li>Senior High School Strand</li>
            <li>
              Academic Grades (Core Subjects, Applied Subjects, Specialized
              Subjects)
            </li>
          </ul>
        </div>

        <div className="d-flex justify-content-end m-2">
          {!isFirstStep && <BackButton onBack={onBack} />}
          <NextButton onNext={onNext} />
        </div>
      </div>
    </Container>
  );
}

export default AcademicInstruction;
