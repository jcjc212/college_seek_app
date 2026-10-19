import React from 'react';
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
import AssessmentProgress from '../../components/student/assessmentProgress';

const AssessmentStages = [
    {
        label: "Privacy Consent",
        pages: [PrivacyConsent],
    },
    {
        label: "Personal interest",
        pages: [
            PersonalInterest,
            RealisticForm,
            InvestigativeForm,
            ArtisticForm,
            SocialForm,
            EnterprisingForm,
            ConventionalForm
        ],
    },
    {
        label: "Academics",
        pages: [
            AcademicInstruction,
            AcademicInformation
        ],
    }
];

const AssessmentFlow = AssessmentStages.flatMap((stage, stageIndex) =>
    stage.pages.map((Page) => ({ Page, stageIndex }))
);

function AssessmentPage() {
    const [currentStep, setCurrentStep] = useState(0);

    const handleNext = () => {
        if (currentStep < AssessmentFlow.length - 1) {
            setCurrentStep(currentStep + 1);
        }   
    };

    const handleBack = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    };

    
    const { Page: CurrentContent, stageIndex } = AssessmentFlow[currentStep];

    return (
        <>
            <AssessmentProgress 
                currentStage={stageIndex + 1} 
                labels={AssessmentStages.map((stage) => stage.label)}
            />
            <CurrentContent
                onNext={handleNext}
                onBack={handleBack}
                isFirstStep={currentStep === 0}
                isLastStep={currentStep === AssessmentFlow.length - 1}
                />
        </>
    );
}

export default AssessmentPage;
