import React from 'react';
import '../../Student.css';
import { Form, Row, Col } from 'react-bootstrap'
import { subjectByStrand } from '../../mockData.jsx'

function CoreSub({ selectedStrand }){
    const coreSubjects = subjectByStrand[selectedStrand] ? subjectByStrand[selectedStrand].coreSubjects : [];

    return(
        <div className = "m-2">
            <h4>Core Subject</h4>
            <div className = "border border-primary-subtle p-3">
                <Form>
                    {coreSubjects.map((subject, index) => (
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

export default CoreSub;