import React from 'react';
import '../../../Student.css';
import { Row, Col, Container, Form } from 'react-bootstrap'
import { useState } from 'react';
import AssessmentForm from '../AssessmentForm';
import {NextButton, BackButton} from '../../common/seekappButton';

function SocialForm({ onNext, onBack, isFirstStep, isLastStep }){
return(
    <Container>
            <div className = "bg-white border border-primary-subtle mx-auto m-5 w-75 p-5 text-start">
                <div>
                    <h3 className="text-primary-emphasis">Social</h3>
                </div>
                <div>
                    <p className = "fst-italic"> Social careers involve helping, nurturing, and teaching other people. These careers often require assisting or providing service to others</p>
                </div>
                
                <div className = "mt-3">
                    <div className = "border border-primary-subtle rounded p-3">
                        <h5 className = "text-primary-emphasis fw-bold">Help people with personal or emotional problems</h5>

                        <AssessmentForm></AssessmentForm>
                    </div>

                    <div className = "border border-primary-subtle rounded p-3 mt-3">
                        <h5 className = "text-primary-emphasis fw-bold">Give career guidance to people</h5>

                        <AssessmentForm></AssessmentForm>
                    </div>

                    <div className = "border border-primary-subtle rounded p-3 mt-3">
                        <h5 className = "text-primary-emphasis fw-bold">Perform rehabilitation therapy</h5>

                        <AssessmentForm></AssessmentForm>
                    </div>

                    <div className = "border border-primary-subtle rounded p-3 mt-3">
                        <h5 className = "text-primary-emphasis fw-bold">Do volunteer work at a non-profit organization</h5>

                        <AssessmentForm></AssessmentForm>
                    </div>

                    <div className = "border border-primary-subtle rounded p-3 mt-3">
                        <h5 className = "text-primary-emphasis fw-bold">Teach a high-school class</h5>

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

export default SocialForm;
