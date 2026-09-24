import React from 'react';
import '../../Student.css';
import { Form, Row, Col } from 'react-bootstrap'
import { programs, universities } from '../../mockData.jsx'

function ProgramsList (){

    const program  = programs[0];
    const universitiesOfferingProgram = program.universityIds.map(id => universities.find(university => university.id === id));
    
    return (
        <div className = "pt-3">
            {programs.map((program2, index) => (
                <div key={index}className="mb-3 border border-secondary-subtle text-start p-5 rounded bg-white">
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
                            {universitiesOfferingProgram.map((university, index) => ( 
                                <div key={index}  className="mb-3 mt-2">
                                    <div>  
                                        <ul>
                                            <li>{university.name}</li>
                                        </ul>
                                    </div>
                                </div>
                            ))}
                        </Col>  
                    </Row>
                </div>
                )
            )}

        </div>
    )
}

export default ProgramsList;