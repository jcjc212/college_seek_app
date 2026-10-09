import React from 'react';
import '../../Student.css';
import { Col, Row, Button} from 'react-bootstrap'
import { useState } from 'react';


function WhatPage({targetRef, onHowClick}) {
    return (
        <div className = "mt-5 py-5 px-3 vh-100 d-flex align-items-center" ref = {targetRef}>
            <Row className = "align-items-center w-100">
                <Col>
                    <div className = "text-start text-white fw-bold bg-black bg-opacity-50 p-5 rounded">
                        <h2>What is SEEK - APP?</h2>
                        <p className = "mt-2">SEEK-APP helps you discover five programs that matches you and universities in Laguna that offers them. Already have a program in mind? SEEK-APP can still show you the universities that offer your chosen program. This website considers not only your interests but also your location, financial capacity, SHS strand, and grades.</p>
                    </div>
                </Col>
                <Col className = "d-flex align-items-center justify-content-center">  
                    <Button 
                        variant = "brand" 
                        className = "rounded p-3 border text-white" 
                        onClick={onHowClick}>
                        HOW DOES IT WORK?
                    </Button>
                </Col>
            </Row>
        </div>
    );
}

export default WhatPage;
