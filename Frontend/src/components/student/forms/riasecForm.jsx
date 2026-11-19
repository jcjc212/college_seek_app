import React from "react";
import "../../../Student.css";
import { Container } from "react-bootstrap";
import { useState, useEffect } from "react";
import AssessmentForm from "../AssessmentForm";
import { NextButton, BackButton } from "../../common/seekappButton";

function RiasecForm({ category, answers, onAnswer, onNext, onBack, isFirstStep, isLastStep }) {
    const [question, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

    useEffect(() => {
        setLoading(true);
        fetch(`${BASEURL}/api/riasecquestion/?category=${category}`)
          .then((response) => {
            if (!response.ok) {
              throw new Error("Failed to load questions");
            }
            return response.json();
          })
          .then((data) => setQuestions(data))
          .catch((err) => setError(err))
          .finally(() => setLoading(false));
      }, [category]);

    if (loading) {
      return <p className="text-center text-muted">Loading Questions...</p>;
    }

    if (error) {
      return <p className="text-center text-danger">Error: {error.message}</p>;
    }
    
    const allAnswered =
        question.length > 0 && question.every((q) => answers[q.id] !== undefined);

  return (
    <Container className="px-4 px-md-0">
      <div className="bg-white border border-primary-subtle mx-auto m-3 w-md-75 p-md-5 p-4 text-start rounded">
        <div className="mt-3">
            {question.map((questions, index) => (
                <div
                    key={questions.id}
                    className={`border border-primary-subtle rounded p-3 ${index > 0 ? "mt-3" : ""}`}
                >

                <h5 className="text-primary-emphasis fw-bold">{questions.question}</h5>

                <AssessmentForm 
                    questionID={questions.id} 
                    value={answers[questions.id]}
                    onChange={(value) => onAnswer(questions.id, value)} 
                />
                </div>
            ))}
        </div>

        <div className="d-flex justify-content-end m-2">
          {!isFirstStep && <BackButton onBack={onBack} />}
          <NextButton onNext={onNext} disabled={!allAnswered} />
        </div>
      </div>
    </Container>
  );
}

export default RiasecForm;
