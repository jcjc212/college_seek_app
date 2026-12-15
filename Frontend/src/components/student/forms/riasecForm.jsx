import React, { useState } from "react";
import "../../../Student.css";
import { Container } from "react-bootstrap";
import AssessmentForm from "../AssessmentForm";
import { NextButton, BackButton } from "../../common/seekappButton";
import LoadingSpinner from "../../common/LoadingSpinner";

function RiasecForm({
  questions = [],
  loading,
  error,
  answers,
  onAnswer,
  onNext,
  onBack,
  isFirstStep,
  isLastStep,
}) {
  const [showValidation, setShowValidation] = useState(false);

  if (loading) {
    return <LoadingSpinner message="Loading questions..." fullScreen={false} />;
  }

  if (error) {
    return <p className="text-center text-danger">Error: {error.message}</p>;
  }

  const allAnswered =
    questions.length > 0 && questions.every((q) => answers[q.id] !== undefined);

  const handleNextClick = () => {
    if (!allAnswered) {
      setShowValidation(true);
      const firstUnanswered = questions.find(
        (q) => answers[q.id] === undefined,
      );
      if (firstUnanswered) {
        document
          .getElementById(`question-card-${firstUnanswered.id}`)
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    setShowValidation(false);
    onNext();
  };

  return (
    <Container className="px-4 px-md-0">
      <div className="bg-white border border-primary-subtle mx-auto m-3 w-md-75 p-md-5 p-4 text-start rounded">
        <div className="mt-3">
          {questions.map((item, index) => {
            const isMissing = showValidation && answers[item.id] === undefined;

            return (
              <div
                key={item.id}
                id={`question-card-${item.id}`}
                className={`border rounded p-3 ${index > 0 ? "mt-3" : ""} ${
                  isMissing ? "border-danger" : "border-primary-subtle"
                }`}
              >
                <h5 className="text-primary-emphasis mb-1 fw-bold">
                  {item.question}
                </h5>

                <AssessmentForm
                  questionID={item.id}
                  value={answers[item.id]}
                  onChange={(value) => onAnswer(item.id, value)}
                />

                {isMissing && (
                  <small className="text-danger d-block mt-1">
                    This question is required.
                  </small>
                )}
              </div>
            );
          })}
        </div>

        <div className="d-flex flex-wrap justify-content-end align-items-center gap-2 m-2">
          {showValidation && !allAnswered && (
            <small className="text-danger me-auto">
              Please answer all questions on this page before proceeding.
            </small>
          )}
          {!isFirstStep && <BackButton onBack={onBack} />}
          <NextButton onNext={handleNextClick} />
        </div>
      </div>
    </Container>
  );
}

export default RiasecForm;
