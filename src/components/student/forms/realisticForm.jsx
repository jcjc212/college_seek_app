import React from 'react';
import '../../../Student.css';
import { Row, Col, Container, Form } from 'react-bootstrap'
import { useState } from 'react';
import AssessmentForm from '../AssessmentForm';
import {NextButton, BackButton} from '../../common/seekappButton';

function RealisticForm({ onNext, onBack, isFirstStep, isLastStep }){
return(
    <Container>
            <div className = "bg-white border border-primary-subtle mx-auto m-5 w-75 p-5 text-start">
                <div>
                    <h3 className="text-primary-emphasis">Realistic</h3>
                </div>
                <div>
                    <p className = "fst-italic">Realistic careers involve working with hands, tools, and machines. Realistic activities often deal with plants, animals, and real-world materials like wood, tools, and machinery. Many of the careers involve practical problems and solutions, and occasionally working outdoors. </p>
                </div>
                
                <div className = "mt-3">
                    <div className = "border border-primary-subtle rounded p-3">
                        <h5 className = "text-primary-emphasis fw-bold">Build Kitchen Cabinets</h5>

                        <AssessmentForm></AssessmentForm>
                    </div>

                    <div className = "border border-primary-subtle rounded p-3 mt-3">
                        <h5 className = "text-primary-emphasis fw-bold">Repair household appliances</h5>

                        <AssessmentForm></AssessmentForm>
                    </div>

                    <div className = "border border-primary-subtle rounded p-3 mt-3">
                        <h5 className = "text-primary-emphasis fw-bold">Assemble Electronic Parts</h5>

                        <AssessmentForm></AssessmentForm>
                    </div>

                    <div className = "border border-primary-subtle rounded p-3 mt-3">
                        <h5 className = "text-primary-emphasis fw-bold">Drive a truck to deliver packages to offices and homes</h5>

                       <AssessmentForm></AssessmentForm>
                    </div>

                    <div className = "border border-primary-subtle rounded p-3 mt-3">
                        <h5 className = "text-primary-emphasis fw-bold">Test the quality of parts before shipment</h5>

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

export default RealisticForm;
