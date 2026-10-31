import React from "react";
import "../../../Student.css";
import { Container, Button, ToggleButton, ButtonGroup } from "react-bootstrap";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ViewResult, BackButton } from "../../common/seekappButton";
import StrandForm from "../strandForm";
import { AppliedSub11, AppliedSub12 } from "../appliedSub";
import { CoreSub11, CoreSub12 } from "../coreSub";
import { SpecializedSub11, SpecializedSub12 } from "../specializedSub";

function AcademicInformation({ onNext, onBack, isFirstStep, isLastStep }) {
  const navigate = useNavigate();
  const [selectedStrand, setSelectedStrand] = useState(null);
  const [selectedGrade, setSelectedGrade] = useState(false);

  const gradeOpt = [
    { name: "Grade 11", value: "1" },
    { name: "Grade 12", value: "2" },
  ];

  const handleClick = () => {
    navigate("/results");
  };

  return (
    <Container className="px-4 px-md-0">
      <div className="bg-white border border-primary-subtle mx-auto m-3 w-md-75 p-md-5 p-4 text-start d-flex flex-column gap-3 rounded">
        <div>
          <h3 className="text-primary-emphasis">Academic Information</h3>
        </div>

        <div className="border border-primary-subtle p-3 rounded">
          <p>What strand did you take in Senior High School?</p>
          <StrandForm
            selectedStrand={selectedStrand}
            setSelectedStrand={setSelectedStrand}
          ></StrandForm>
        </div>
        <div className="d-flex justify-content-end">
          <Button>Take Photo</Button>
        </div>
        <div className="border border-primary-subtle p-3 rounded">
          <p>What grades did you get in each subject?</p>

          <div className="d-flex justify-content-center my-4">
            <ButtonGroup className="w-100">
              {gradeOpt.map((grades, x) => (
                <ToggleButton
                  key={x}
                  id={`grades-${x}`}
                  type="radio"
                  variant={x % 2 ? "grade" : "grade"}
                  className="flex-fill"
                  name="grade"
                  value={grades.value}
                  checked={selectedGrade === grades.value}
                  onChange={(e) => setSelectedGrade(e.currentTarget.value)}
                >
                  {grades.name}
                </ToggleButton>
              ))}
            </ButtonGroup>
          </div>

          <div className={selectedGrade === "1" ? "" : "d-none"}>
            <CoreSub11 selectedStrand={selectedStrand} />
            <AppliedSub11 selectedStrand={selectedStrand} />
            <SpecializedSub11 selectedStrand={selectedStrand} />
          </div>

          <div className={selectedGrade === "2" ? "" : "d-none"}>
            <CoreSub12 selectedStrand={selectedStrand} />
            <AppliedSub12 selectedStrand={selectedStrand} />
            <SpecializedSub12 selectedStrand={selectedStrand} />
          </div>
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
