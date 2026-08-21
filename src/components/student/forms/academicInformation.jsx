import React from 'react';
import '../../../Student.css';
import { Row, Col, Container, Form } from 'react-bootstrap'
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {NextButton, BackButton} from '../../common/FormButton';


function AcademicInformation({ onNext, onBack, isFirstStep, isLastStep }){
    const navigate = useNavigate();

    const handleClick = () => {
        navigate('/results'); 
    };

return(
    <Container>
        <div className = "bg-white border border-primary-subtle mx-auto m-5 w-75 p-5 text-start">
            <div>
                <h3 className="text-primary-emphasis">Academic Information</h3>
            </div>
            
            <div className = "border border-primary-subtle p-3">
                
            </div>
                  
            <div className = "d-flex justify-content-end m-2">
                {!isFirstStep && <BackButton onBack={onBack} />}
                <NextButton onNext={handleClick} />   
            </div>
        </div>
    </Container>
    )
}

export default AcademicInformation;
