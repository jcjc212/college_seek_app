import React from 'react';
import '../../Student.css';
import { useState } from 'react';
import PrivacyConsent from '../../components/student/forms/privacyConsent';
import PersonalInterest from '../../components/student/forms/personalInterest';
import AcademicInformation from '../../components/student/forms/academicInformation';
import AcademicInstruction from '../../components/student/forms/academicInstruction';
import RealisticForm from '../../components/student/forms/realisticForm';
import InvestigativeForm from '../../components/student/forms/investigativeForm';
import ArtisticForm from '../../components/student/forms/artisticForm';
import SocialForm from '../../components/student/forms/socialForm';
import EnterprisingForm from '../../components/student/forms/enterprisingForm';
import ConventionalForm from '../../components/student/forms/conventionalForm';

const AssessmentFlow = [PrivacyConsent, PersonalInterest, RealisticForm, InvestigativeForm, ArtisticForm, SocialForm, EnterprisingForm, ConventionalForm, AcademicInstruction, AcademicInformation];

function AssessmentPage() {
    const [currentStep, setCurrentStep] = useState(0);

    const handleNextButton = () => {
        setCurrentStep((prev) => prev + 1);
    };

    const handleBackButton = () => {
        setCurrentStep((prev) => prev - 1);
    };

    const CurrentContent = AssessmentFlow[currentStep];

    return (
        <CurrentContent
            onNext={handleNextButton}
            onBack={handleBackButton}
            isFirstStep={currentStep === 0}
            isLastStep={currentStep === AssessmentFlow.length - 1}
            />
    
    );
}

export default AssessmentPage;
