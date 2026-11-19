import React from "react";
import "../../Student.css";
import { programs, submissions } from "../../mockData.jsx";
import { Badge } from "react-bootstrap";

function ProgramResult({ onSelectProgram, selectedProgram }) {
  const submission = submissions[0];

  const recommendedPrograms = submission.recommendedProgramIds.map((id) =>
    programs.find((program) => program.id === id),
  );

  return (
    <div className="mt-2">
      {recommendedPrograms.map((program) => {
        const isSelected = selectedProgram?.id === program.id;

        return (
          <div
            key={program.id}
            className={`mb-3 border p-3 rounded bg-white zoom-out-exit ${isSelected ? "border-2 border-secondary-subtle" : "border border-gray"}`}
            onClick={() => onSelectProgram(program)}
          >
            <div>
              <h5>{program.name}</h5>
            </div>
            <span className="fs-8 text-secondary fw-bold">
              Possible Careers
            </span>
            <div className="d-flex flex-wrap gap-1 mt-1">
              {program.careers.map((career) => (
                <Badge
                  key={career}
                  className="rounded fw-normal text-primary rounded-pill"
                  bg="primary-subtle"
                >
                  {career}
                </Badge>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default ProgramResult;
