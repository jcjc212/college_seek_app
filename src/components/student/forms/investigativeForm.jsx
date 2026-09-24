import React from 'react';
import '../../../Student.css';
import { Row, Col, Container, Form } from 'react-bootstrap'
import { useState } from 'react';
import AssessmentForm from '../AssessmentForm';
import {NextButton, BackButton} from '../../common/seekappButton';

function InvestigativeForm({ onNext, onBack, isFirstStep, isLastStep }){
return(
    <Container>
            <div className = "bg-white border border-primary-subtle mx-auto m-5 w-75 p-5 text-start">
                <div>
                    <h3 className="text-primary-emphasis">Investigative</h3>
                </div>
                <div>
                    <p className = "fst-italic">Investigative careers involve working with ideas, and scientific and research pursuits. Investigative activities often require an extensive amount of thinking. These careers can involve searching for facts and figuring out problems mentally.</p>
                </div>
                
                <div className = "mt-3">
                    <div className = "border border-primary-subtle rounded p-3">
                        <h5 className = "text-primary-emphasis fw-bold">Develop a new medicine</h5>

                        <AssessmentForm></AssessmentForm>
                    </div>

                    <div className = "border border-primary-subtle rounded p-3 mt-3">
                        <h5 className = "text-primary-emphasis fw-bold">Study ways to reduce water pollution</h5>

                        <AssessmentForm></AssessmentForm>
                    </div>

                    <div className = "border border-primary-subtle rounded p-3 mt-3">
                        <h5 className = "text-primary-emphasis fw-bold">Conduct chemical experiments</h5>

                        <AssessmentForm></AssessmentForm>
                    </div>

                    <div className = "border border-primary-subtle rounded p-3 mt-3">
                        <h5 className = "text-primary-emphasis fw-bold">Examine blood samples using microscope</h5>

                        <AssessmentForm></AssessmentForm>
                    </div>

                    <div className = "border border-primary-subtle rounded p-3 mt-3">
                        <h5 className = "text-primary-emphasis fw-bold">Develop a way to better predict the weather</h5>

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

export default InvestigativeForm;
