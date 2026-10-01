import React from 'react';
import '../../Student.css';
import { programs, submissions } from '../../mockData.jsx';

function ProgramResult({ onSelectProgram }) {

    const submission = submissions[0];

    const recommendedPrograms = submission.recommendedProgramIds.map(id => programs.find(program => program.id === id));

    return(
        <div className = "mt-2 scroll">
            {recommendedPrograms.map((program) => (
                <div 
                    key={program.id} 
                    className="mb-3 border border-secondary-subtle p-3 rounded bg-white zoom-out-exit" 
                    onClick={() => onSelectProgram(program)}>
                    <div>
                        <h5>{program.name}</h5>
                    </div>
                    <div className="d-flex flex-wrap gap-1">
                        {program.careers.map ((career) => 
                            <span
                                key={career}
                                className="border border-primary-subtle rounded p-2 text-dark bg-primary-subtle"
                            >
                                {career}
                            </span>)
                        }
                    </div>
                </div>
            ))}
        </div>
    );
}

export default ProgramResult;
