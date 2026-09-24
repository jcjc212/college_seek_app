import React from 'react';
import '../../../Student.css';
import { Container } from 'react-bootstrap'
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ViewResult, BackButton } from '../../common/seekappButton';
import StrandForm from '../strandForm';
import AppliedSub from '../appliedSub';
import CoreSub from '../coreSub';
import SpecializedSub from '../specializedSub'


function AcademicInformation({ onNext, onBack, isFirstStep, isLastStep }){
    const navigate = useNavigate();
    const [selectedStrand, setSelectedStrand] = useState(null);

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
                <p>What strand did you take in Senior High School?</p>
                <StrandForm selectedStrand={selectedStrand} setSelectedStrand={setSelectedStrand}></StrandForm>
            </div>
                  
            <div className = "border border-primary-subtle p-3">
                <p>What grades did you get in each subject?</p>
            
                <CoreSub
                    selectedStrand={selectedStrand}
                />

                <AppliedSub
                    selectedStrand={selectedStrand}
                />

                <SpecializedSub
                    selectedStrand={selectedStrand}
                />

            </div>

            <div className = "d-flex justify-content-end m-2">
                {!isFirstStep && <BackButton onBack={onBack} />}
                <ViewResult onNext={handleClick} />   
            </div>
        </div>
    </Container>
    )
}

export default AcademicInformation;
