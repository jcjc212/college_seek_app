import React from 'react';
import { Form, Row, Col } from 'react-bootstrap'
import { subjectByStrand } from '../../mockData.jsx'

export function CoreSub11({ selectedStrand }){
    const coreSubjects = subjectByStrand[selectedStrand] ? subjectByStrand[selectedStrand].coreSubjects11 : [];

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

export function CoreSub12({ selectedStrand }){
    const coreSubjects12 = subjectByStrand[selectedStrand] ? subjectByStrand[selectedStrand].coreSubject12 : [];

    return(
        <div className = "m-2">
            <h4>Core Subject</h4>
            <div className = "border border-primary-subtle p-3">
                <Form>
                    {coreSubjects12.map((subject, index) => (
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
