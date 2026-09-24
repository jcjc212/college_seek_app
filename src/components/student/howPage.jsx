import React from 'react';
import '../../Student.css';
import { Form, Col, Row, Button, Collapse } from 'react-bootstrap'
import { useState } from 'react';

function HowPage() {
    return (
        <div className = "mt-5 py-5 px-3">
            <Row className = "align-items-center">
                <Col className = "d-flex align-items-center justify-content-center">
                    <div className = "text-start">
                        <Button className = "rounded p-3 border border-primary">
                            SEEK MY COLLEGE
                        </Button>
                    </div>
                </Col>
                <Col>
                    <div className = "text-start text-white">
                        <div>
                            <h2>How does SEEK - APP work?</h2>
                        </div>
                        <div className = "mt-2">
                            <ol>
                                <li>Enter the information being asked</li>
                                <li>The website will evaluate your response</li>
                                <li>Ideal programs and universities will be presented to you</li>
                            </ol>
                        </div>
                    </div>
                </Col>
            </Row>
        </div>
    );
}

export default HowPage;
