import React from 'react';
import '../../../Student.css';
import { Row, Col, Container, Form } from 'react-bootstrap'
import { useState } from 'react';
import {NextButton, BackButton} from '../../common/seekappButton';

function privacyConsent({ onNext, onBack, isFirstStep , isLastStep }){
    const [consented, setConsented] = useState(false);
return(
    <Container>
        <div className = "bg-white border border-primary-subtle mx-auto m-5 w-75 p-5 text-start">
            <div>
                <h3 className="text-primary-emphasis">Privacy Consent</h3>
            </div>
            <div className = "border border-primary-subtle p-3">
                <p>By proceeding, you agree to the collection of your academic records and interests for the following purposes: </p>

                <ul className = "mt-3">
                    <li>
                        To generate personalized program and university recommendations
                    </li>
                    <li> 
                        To maintain anonymous records for the guidance advocate's reference and monitoring
                    </li>
                </ul>

                <p>Your data will be kept strictly confidential and used solely for the purposes</p>
            </div>
            <div className = "mt-3">
                 <Form>
                    <Form.Check 
                    type="checkbox"
                    label = "I consent to the collection of my personal data for generating program and university recommendations and for the guidance advocate to keep anonymous records."
                    checked={consented}
                    onChange={(e) => setConsented(e.target.checked)}
                    />
                </Form>
            </div>
            <div className = "d-flex justify-content-end">
                {!isFirstStep && <BackButton onBack={onBack} />}
                <NextButton onNext={onNext} disabled={!consented} />   
            </div>
        </div>
    </Container>
    )
}

export default privacyConsent;
