import React from 'react';
import '../../../Student.css';
import { Row, Col, Container, Form } from 'react-bootstrap'
import { useState } from 'react';
import {NextButton, BackButton} from '../../common/seekappButton';

function PersonalInterest({ onNext, onBack, isFirstStep, isLastStep }){
return(
    <Container>
        <div className = "bg-white border border-primary-subtle mx-auto m-5 w-75 p-5 text-start">
            <div>
                <h3 className="text-primary-emphasis">Personal Interest</h3>
            </div>
            <div>
                <p>Select the response that best describes how you feel about doing it, ranging from "Strongly Dislike" to "Strongly Like"</p>
            </div>
                
            <div className = "mt-3">
                <ul>
                    <li>Realistic</li>
                    <li>Investigative</li>
                    <li>Artistic</li>
                    <li>Social</li>
                    <li>Enterprising</li>
                    <li>Conventional</li>
                </ul>
            </div>
                
            <div className = "d-flex justify-content-end m-2">
                {!isFirstStep && <BackButton onBack={onBack} />}
                <NextButton onNext={onNext}/>   
            </div>
        </div>
    </Container>
    );
}

export default PersonalInterest;
