import React from 'react';
import '../../../Student.css';
import { Row, Col, Container, Form } from 'react-bootstrap'
import { useState } from 'react';
import {NextButton, BackButton} from '../../common/seekappButton';
import AssessmentForm from '../AssessmentForm';

function ConventionalForm({ onNext, onBack, isFirstStep, isLastStep }){
return(
    <Container>
            <div className = "bg-white border border-primary-subtle mx-auto m-5 w-75 p-5 text-start">
                <div>
                    <h3 className="text-primary-emphasis">Conventional</h3>
                </div>

                <div>
                    <p className = "fst-italic">Conventional careers involve the ordered and systematic manipulation of data with clear standards, typically, in a business setting. Conventional activities typically require following set rules with an attention to detail. </p>
                </div>
                
                <div className = "mt-3">
                    <div className = "border border-primary-subtle rounded p-3">
                        <h5 className = "text-primary-emphasis fw-bold">Load computer software into a large computer network</h5>

                        <AssessmentForm></AssessmentForm>
                    </div>

                    <div className = "border border-primary-subtle rounded p-3 mt-3">
                        <h5 className = "text-primary-emphasis fw-bold">Operate a calculator</h5>

                        <AssessmentForm></AssessmentForm>
                    </div>

                    <div className = "border border-primary-subtle rounded p-3 mt-3">
                        <h5 className = "text-primary-emphasis fw-bold">Keep shipping and receiving records</h5>

                        <AssessmentForm></AssessmentForm>
                    </div>

                    <div className = "border border-primary-subtle rounded p-3 mt-3">
                        <h5 className = "text-primary-emphasis fw-bold">Inventory supplies using a hand-held computer</h5>

                        <AssessmentForm></AssessmentForm>
                    </div>

                    <div className = "border border-primary-subtle rounded p-3 mt-3">
                        <h5 className = "text-primary-emphasis fw-bold">Stamp, sort, and distribute mail for an organization</h5>

                        <AssessmentForm></AssessmentForm>
                    </div>
                </div>
                    
                <div className = "d-flex justify-content-end m-2">
                    {!isFirstStep && <BackButton onBack={onBack} />}
                    <NextButton onNext={onNext}/>   
                </div>
        </div>
    </Container>
    );
}

export default ConventionalForm;
