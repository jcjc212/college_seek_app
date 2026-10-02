import React from 'react';
import '../../Student.css';
import { Form, Col, Row, Button, Collapse } from 'react-bootstrap'
import { universities } from '../../mockData.jsx'
import { useState } from 'react';


function UniversityResult({ program }){
     const [openId, setOpenId] = useState(null);

     const universityList = program.universityIds.map(id => universities.find(university => university.id === id));

    return(
        <div className = "scroll border border-secondary-subtle p-3 bg-white rounded">
            {universityList.map((university, index) => (
                <div key={index} className="mb-3 border border-secondary-subtle rounded p-3 bg-primary-subtle">
                    <Row className="flex-nowrap justify-content-between align-items-start">
                        <Col>
                            <p className="fw-bold fs-5">{university.name}</p>
                        </Col>
                        <Col xs="auto">
                            <Button variant = "brand" className = "text-white">View Website</Button>
                        </Col>
                    </Row>
                
                    <p>{university.address}, {university.barangay}, {university.city}</p>
                    <p>Tuition Fee: {university.minTuition} - {university.maxTuition}</p>

                    <Button
                        onClick = {() => setOpenId(openId === university.id ? null : university.id)}
                        aria-controls={`admission-${university.id}`}
                        aria-expanded={openId === university.id}
                        className = "mt-2 w-100"
                        variant = "transparent"
                    >
                        View Admission {openId === university.id}
                    </Button>

                    <Collapse  in={openId === university.id}>
                        <div  id={`admission-${university.id}`}  className = "border border-secondary-subtle p-3 mt-2 rounded bg-white">
                            <p>Admission Requirements </p>
                            <ul>
                                <li>Admission Period: {university.admissionPeriod}</li>
                                <li>Requirements: 
                                    <ul>
                                        {university.admissionRequirements.map((requirement) => (
                                            <li key={requirement}>{requirement}</li>
                                        ))}
                                    </ul>
                                </li>
                                <li>Scholarships: {university.scholarshipAvailable ? "Yes, Scholarships Available" : "No, any scholarships are not accredited"}</li>
                            </ul>
                        </div>
                    </Collapse>
                </div>
            ))}
        </div>
    );
}

export default UniversityResult;
