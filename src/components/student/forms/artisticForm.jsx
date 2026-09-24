import React from 'react';
import '../../../Student.css';
import { Row, Col, Container, Form } from 'react-bootstrap'
import { useState } from 'react';
import AssessmentForm from '../AssessmentForm';
import {NextButton, BackButton} from '../../common/seekappButton';

function ArtisticForm({ onNext, onBack, isFirstStep, isLastStep }){
return(
    <Container>
        <div className = "bg-white border border-primary-subtle mx-auto m-5 w-75 p-5 text-start">
            <div>
                <h3 className="text-primary-emphasis">Artistic</h3>
            </div>
                
            <div>
                <p className = "fst-italic">Artistic careers involve self-expression and creativity and are typically associated with the performing, written, and visual arts. Artistic activities often require working with forms, designs and patterns, and the work can be done without following a clear set of rules</p>
            </div>
                
                <div className = "mt-3">
                    <div className = "border border-primary-subtle rounded p-3">
                        <h5 className = "text-primary-emphasis fw-bold">Write Books or Plays</h5>

                        <AssessmentForm></AssessmentForm>
                    </div>

                    <div className = "border border-primary-subtle rounded p-3 mt-3">
                        <h5 className = "text-primary-emphasis fw-bold">Compose or arrange music</h5>

                        <AssessmentForm></AssessmentForm>
                    </div>

                    <div className = "border border-primary-subtle rounded p-3 mt-3">
                        <h5 className = "text-primary-emphasis fw-bold">Create special effects for movies</h5>

                        <AssessmentForm></AssessmentForm>
                    </div>

                    <div className = "border border-primary-subtle rounded p-3 mt-3">
                        <h5 className = "text-primary-emphasis fw-bold">Paint sets for plays</h5>

                        <AssessmentForm></AssessmentForm>
                    </div>

                    <div className = "border border-primary-subtle rounded p-3 mt-3">
                        <h5 className = "text-primary-emphasis fw-bold">Write scripts for movies or television shows</h5>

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

export default ArtisticForm;
