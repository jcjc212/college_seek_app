import React from 'react';
import '../../Student.css';
import { Row, Col } from 'react-bootstrap'
import { universities } from '../../mockData.jsx'

function ProgramsList ({ programs }){

    const program  = programs[0];

    return(
            <div className = "pt-3">
                {programs.map((program2) => {
                    const universitiesOfferingProgram = program2.universityIds
                    .map(id => universities.find(university => university.id === id))
                    .filter(Boolean);
                    
        return (
            <div key={program2.id} className="mb-3 border border-primary-subtle text-start p-4 rounded bg-white">
                    <Row>
                        <Col>
                            <div>
                                <h6>{program2.name}</h6>
                            </div>
                            <div>
                                <p>Possible Careers:</p>
                            </div>
                            <div className="d-flex flex-wrap gap-2 mt-2">
                                <br></br>
                                {program2.careers.map ((career) => 
                                    <span
                                        key={career}
                                        className="border border-primary-subtle rounded p-1 text-dark bg-primary-subtle"
                                    >
                                        {career}
                                    </span>)
                                }
                            </div>
                        </Col>
                        <Col>
                            <p className = "fw-bold mb-3">Universities Offering This Program:</p>
                            <ul className="mb-0">
                                {universitiesOfferingProgram.map((university) => ( 
                                    <li key={university.id}>{university.name}</li>
                                ))}
                            </ul>
                        </Col>  
                    </Row>
                </div>
                )
            })}

            {programs.length === 0 && (
                <p className="text-center text-muted">No programs found.</p>
            )}
    </div>
    )
}

export default ProgramsList;