import React from "react";
import { Badge } from "react-bootstrap";

function ProgramResult({ programs = [], onSelectProgram, selectedProgram }) {
  return (
    <div className="mt-2">
      {programs.map((program) => {
        const isSelected = selectedProgram?.id === program.id;

        return (
          <div
            key={program.id}
            className={`mb-3 border p-3 rounded bg-white zoom-out-exit ${isSelected ? "border-2 border-secondary-subtle" : "border border-gray"}`}
            onClick={() => onSelectProgram(program)}
          >
            <div>
              <h5>{program.rank}</h5>
              <h5>{program.name}</h5>
            </div>
            <span className="fs-8 text-secondary fw-bold">
              Possible Careers
            </span>
            <div className="d-flex flex-wrap gap-1 mt-1">
              {(program.career || []).map((cr) => (
                <Badge
                  key={cr}
                  className="rounded fw-normal text-primary rounded-pill"
                  bg="primary-subtle"
                >
                  {cr}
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
