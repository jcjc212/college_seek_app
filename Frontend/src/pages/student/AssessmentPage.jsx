  import React from "react";
  import { useState } from "react";
  import PrivacyConsent from "../../components/student/forms/privacyConsent";
  import PersonalInterest from "../../components/student/forms/personalInterest";
  import AcademicInformation from "../../components/student/forms/academicInformation";
  import AcademicInstruction from "../../components/student/forms/academicInstruction";
  import RiasecForm from "../../components/student/forms/riasecForm";
  import AssessmentProgress from "../../components/student/assessmentProgress";

  const riasecPage = (category) => ({ Page: RiasecForm, props: { category } });

  const AssessmentStages = [
    {
      label: "Privacy Consent",
      pages: [{ Page: PrivacyConsent }],
    },
    {
      label: "Personal interest",
      pages: [
      { Page: PersonalInterest },
        riasecPage("R"),
        riasecPage("I"),
        riasecPage("A"),
        riasecPage("S"),
        riasecPage("E"),
        riasecPage("C"),
      ],
    },
    {
      label: "Academics",
      pages: [{ Page: AcademicInstruction }, { Page: AcademicInformation }],
    },
  ];

  const AssessmentFlow = AssessmentStages.flatMap((stage, stageIndex) =>
    stage.pages.map(({ Page, props }) => ({ Page, props, stageIndex })),
  );

  function AssessmentPage() {
    const [currentStep, setCurrentStep] = useState(0);
    const [answers, setAnswers] = useState({});
    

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

    const handleAnswer = (id, value) =>
    setAnswers((prev) => ({ ...prev, [id]: value }));


    const { Page: CurrentContent, props, stageIndex } = AssessmentFlow[currentStep];

    return (
      <>
        <AssessmentProgress
          currentStage={stageIndex + 1}
          labels={AssessmentStages.map((stage) => stage.label)}
        />
        <CurrentContent
          key={currentStep}
          {...props}
          answers={answers}
          onAnswer={handleAnswer}
          onNext={handleNext}
          onBack={handleBack}
          isFirstStep={currentStep === 0}
          isLastStep={currentStep === AssessmentFlow.length - 1}
        />
      </>
    );
  }

  export default AssessmentPage;
