import React from 'react';
import '../../Student.css';
import { Form, Row, Col } from 'react-bootstrap'
import { programs } from '../../mockData.jsx'


function UniversitiesList ({universities}){

    const university  = universities[0];

    return (
        <div className = "mt-3">
            {universities.map((university2) => {
                const programOffered = university2.programIds
                .map(id => programs.find(program => program.id === id))
                .filter(Boolean);

            return (
                <div key={university2.id}  className="mb-3 border border-primary-subtle bg-white rounded text-start p-4">
                    <Row>
                        <Col>  
                            <h3>{university2.name}</h3>
                            <p>{university2.address}, {university2.barangay}, {university2.city}</p>
                            <p>Tuition Fee: {university2.minTuition} - {university2.maxTuition}</p>
                            <p>Admission Period: {university2.admissionPeriod}</p>
                            <hr></hr>

                            <p className = "fw-bold">Admission Requirements:</p>
                                <ul>
                                    {university2.admissionRequirements.map((req, i) => (
                                        <li key={i}>{req}</li>
                                    ))}
                                </ul>

                            <p><b>Scholarships: </b>{university2.scholarshipAvailable ?  "✓" : "X"}</p>
                        </Col>

                        <Col className = "ms-5 mt-4">
                            <p className = "fw-bold">Programs Offered:</p>
                            {programOffered.map((program, index) => (
                                <div key={index} className = "mb-3 mt-2">
                                    <ul>
                                        <li>{program.name}</li>
                                    </ul>
                                </div>
                            ))}
                        </Col>
                    </Row>
                </div>
                );
            })}

            {universities.length === 0 && (
                <p className="text-center text-muted">No universities found.</p>
            )}
        </div>
    );
}

export default UniversitiesList;