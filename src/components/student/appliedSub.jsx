import React from 'react';
import '../../Student.css';
import { Form, Row, Col } from 'react-bootstrap'
import { subjectByStrand } from '../../mockData.jsx'

function AppliedSub({ selectedStrand }){
    const appliedSubjects = subjectByStrand[selectedStrand] ? subjectByStrand[selectedStrand].appliedSubjects : [];

    return(
        <div className = "m-2">
            <h4>Applied Subject</h4>
            <div className = "border border-primary-subtle p-3">
                <Form>
                    {appliedSubjects.map((subject, index) => (
                        <Form.Group key={index} className = "m-3">
                            <Row>
                                <Col sm = "2">
                                    <Form.Control 
                                    type="text"
                                    />
                                </Col>

                                <Col sm="10"> 
                                    <Form.Label>{subject}</Form.Label>
                                </Col>
                            </Row>
                        </Form.Group>
                    ))}
                </Form> 
            </div>
        </div>
    );
}

export default AppliedSub;