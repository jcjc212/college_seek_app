import React from "react";
import "../../../Student.css";
import { Container, Button, ToggleButton, ButtonGroup } from "react-bootstrap";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ViewResult, BackButton } from "../../common/seekappButton";
import StrandForm from "../strandForm";
import ShsSubject from "../shsSubject";

const gradeOpt = [
  { name: "Grade 11", value: 11 },
  { name: "Grade 12", value: 12 },
];

function AcademicInformation({answers, onAnswer, onNext, onBack, isFirstStep, isLastStep }) {
  const navigate = useNavigate();
  const [strands, setStrands] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedGrade, setSelectedGrade] = useState(11);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const handleClick = () => {
    navigate("/results");
  };

  const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

  const selectedStrand = answers.strand ?? null;
  
  useEffect(() => {
    setLoading(true);
      fetch(`${BASEURL}/api/strands/`)
        .then((response) => {
          if (!response.ok) {
            throw new Error("Failed to load strands");
          }
            return response.json();
          })
            .then(setStrands)
            .catch(setError)
            .finally(() => setLoading(false));
        }, []);

  useEffect(() => {
    if (!selectedStrand) {
      setSubjects([]);
      return;
    }
    fetch(`${BASEURL}/api/subjects/?strand=${selectedStrand}&grade_level=${selectedGrade}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load subjects");
        }
        return response.json();
      })
      .then(setSubjects)
      .catch((error) => {
        console.error("Error fetching subjects:", error);
        setSubjects([]);
      });
  }, [selectedStrand, selectedGrade]);

  
  if (loading) {
    return <p className="text-center text-muted">Loading Strands...</p>;
  }
  
  if (error) {
    return <p className="text-center text-danger">Error: {error.message}</p>;
  }

  return (
    <Container className="px-4 px-md-0">
      <div className="bg-white border border-primary-subtle mx-auto m-3 w-md-75 p-md-5 p-4 text-start d-flex flex-column gap-3 rounded">
        <h3 className="text-primary-emphasis">Academic Information</h3>

        <div className="border border-primary-subtle p-3 rounded">
          <p>What strand did you take in Senior High School?</p>
          <StrandForm
            strands={strands}
            selectedStrand={selectedStrand}
            setSelectedStrand={(id) => onAnswer("strand", id)}
          />
        </div>

        <div className="d-flex justify-content-end">
          <Button>Take Photo</Button>
        </div>

        <div className="border border-primary-subtle p-3 rounded">
          <p>What grades did you get in each subject?</p>

          <div className="d-flex justify-content-center my-4">
            <ButtonGroup className="w-100">
              {gradeOpt.map((grades) => (
                <ToggleButton
                  key={grades.value}
                  id={`grades-${grades.value}`}
                  type="radio"
                  variant="grade"
                  className="flex-fill"
                  name="grade"
                  value={grades.value}
                  checked={selectedGrade === grades.value}
                  onChange={() => setSelectedGrade(grades.value)}
                >
                  {grades.name}
                </ToggleButton>
              ))}
            </ButtonGroup>
          </div>
          
          {!selectedStrand ? (
            <p className="text-muted">Select your strand to see your subjects.</p>
          ) : (
            <ShsSubject
              subjects={subjects}
              grades={answers}
              onGrade={onAnswer}
            />
          )}
        </div>

        <div className="d-flex justify-content-end m-2">
          {!isFirstStep && <BackButton onBack={onBack} />}
          <ViewResult onNext={handleClick} />
        </div>
      </div>
    </Container>
  );
}

export default AcademicInformation;
