import React from 'react';
import '../../../Student.css';
import AssessmentForm from '../AssessmentForm';
import { Row, Col, Container, Form } from 'react-bootstrap'
import { useState } from 'react';
import {NextButton, BackButton} from '../../common/seekappButton';


function EnterprisingForm({ onNext, onBack, isFirstStep, isLastStep }){
return(
    <Container>
            <div className = "bg-white border border-primary-subtle mx-auto m-5 w-75 p-5 text-start">
                <div>
                    <h3 className="text-primary-emphasis">Enterprising</h3>
                </div>
                <div>
                    <p className = "fst-italic">Enterprising careers involve selling, managing, and social influence typically in a business context. Enterprising activities often require supervising people, leading projects, and making decisions. </p>
                </div>
                
                <div className = "mt-3">
                    <div className = "border border-primary-subtle rounded p-3">
                        <h5 className = "text-primary-emphasis fw-bold">Manage a department within a large company</h5>

                        <AssessmentForm></AssessmentForm>
                    </div>

                    <div className = "border border-primary-subtle rounded p-3 mt-3">
                        <h5 className = "text-primary-emphasis fw-bold">Start your own business</h5>

                        <AssessmentForm></AssessmentForm>  
                    </div>

                    <div className = "border border-primary-subtle rounded p-3 mt-3">
                        <h5 className = "text-primary-emphasis fw-bold">Negotiate business contracts</h5>

                        <AssessmentForm></AssessmentForm>
                    </div>

                    <div className = "border border-primary-subtle rounded p-3 mt-3">
                        <h5 className = "text-primary-emphasis fw-bold">Market a new line of clothing</h5>

                        <AssessmentForm></AssessmentForm>
                    </div>

                    <div className = "border border-primary-subtle rounded p-3 mt-3">
                        <h5 className = "text-primary-emphasis fw-bold">Sell merchandise at a department store</h5>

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

export default EnterprisingForm;
