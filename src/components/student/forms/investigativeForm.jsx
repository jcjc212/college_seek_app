import React from "react";
import "../../../Student.css";
import { Row, Col, Container, Form } from "react-bootstrap";
import { useState } from "react";
import AssessmentForm from "../AssessmentForm";
import { NextButton, BackButton } from "../../common/seekappButton";

function InvestigativeForm({ onNext, onBack, isFirstStep, isLastStep }) {
  return (
    <Container className="px-4 px-md-0">
      <div className="bg-white border border-primary-subtle mx-auto m-3 w-md-75 p-md-5 p-4 text-start rounded">
        <div className="mt-3">
          <div className="border border-primary-subtle rounded p-3">
            <h5 className="text-primary-emphasis fw-bold">
              Develop a new medicine
            </h5>

            <AssessmentForm></AssessmentForm>
          </div>

          <div className="border border-primary-subtle rounded p-3 mt-3">
            <h5 className="text-primary-emphasis fw-bold">
              Study ways to reduce water pollution
            </h5>

            <AssessmentForm></AssessmentForm>
          </div>

          <div className="border border-primary-subtle rounded p-3 mt-3">
            <h5 className="text-primary-emphasis fw-bold">
              Conduct chemical experiments
            </h5>

            <AssessmentForm></AssessmentForm>
          </div>

          <div className="border border-primary-subtle rounded p-3 mt-3">
            <h5 className="text-primary-emphasis fw-bold">
              Examine blood samples using microscope
            </h5>

            <AssessmentForm></AssessmentForm>
          </div>

          <div className="border border-primary-subtle rounded p-3 mt-3">
            <h5 className="text-primary-emphasis fw-bold">
              Develop a way to better predict the weather
            </h5>

            <AssessmentForm></AssessmentForm>
          </div>
        </div>

        <div className="d-flex justify-content-end m-2">
          {!isFirstStep && <BackButton onBack={onBack} />}
          <NextButton onNext={onNext} />
        </div>
      </div>
    </Container>
  );
}

export default InvestigativeForm;
