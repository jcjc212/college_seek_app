import React from 'react';
import '../../../Student.css';
import { Row, Col, Container, Form } from 'react-bootstrap'
import { useState } from 'react';
import { NextButton, BackButton } from '../../common/seekappButton';

function AcademicInstruction({ onNext, onBack, isFirstStep, isLastStep }){
return(
    <Container>
        <div className = "bg-white border border-primary-subtle mx-auto m-5 w-75 p-5 text-start">
            <div>
                <h3 className="text-primary-emphasis">Academic Information</h3>
            </div>
            <div>
                <p>Provide information about your Senior High School academic background. Select your Senior High School strand and enter the grades you received in your core, applied, and specialized subjects.</p>
            </div>
                
            <div className = "mt-3">
                <ul>
                    <li>Senior High School Strand</li>
                    <li>Academic Grades (Core Subjects, Applied Subjects, Specialized Subjects)</li>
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

export default AcademicInstruction;