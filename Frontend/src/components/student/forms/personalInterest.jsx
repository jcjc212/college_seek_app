import React from "react";
import "../../../Student.css";
import { Container } from "react-bootstrap";
import { NextButton, BackButton } from "../../common/seekappButton";
import OnetCredit from "../../common/onetCredit";

function PersonalInterest({ onNext, onBack, isFirstStep, isLastStep }) {
  return (
    <Container className="px-4 px-md-0">
      <div className="bg-white border border-primary-subtle mx-auto m-3 w-md-75 p-md-5 p-4 text-start rounded">
        <div>
          <h3 className="text-primary-emphasis">Personal Interest</h3>
        </div>
        <div>
          <p className="fs-7 md-fs-6">
            Select the option that best describes how much you would enjoy each
            activity, ranging from "Strongly Dislike" to "Strongly Like". Your
            results will be grouped into sixe categories:
          </p>
        </div>

        <div className="mt-3 fs-7 md-fs-6">
          <ul>
            <li>Realistic</li>
            <li>Investigative</li>
            <li>Artistic</li>
            <li>Social</li>
            <li>Enterprising</li>
            <li>Conventional</li>
          </ul>
        </div>
        <OnetCredit />

        <div className="d-flex justify-content-end m-2">
          {!isFirstStep && <BackButton onBack={onBack} />}
          <NextButton onNext={onNext} />
        </div>
      </div>
    </Container>
  );
}

export default PersonalInterest;
