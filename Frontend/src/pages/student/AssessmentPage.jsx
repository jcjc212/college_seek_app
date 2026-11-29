  import React from "react";
  import { useState, useEffect  } from "react";
  import { useNavigate } from "react-router-dom";
  import PrivacyConsent from "../../components/student/forms/privacyConsent";
  import PersonalInterest from "../../components/student/forms/personalInterest";
  import AcademicInformation from "../../components/student/forms/academicInformation";
  import AcademicInstruction from "../../components/student/forms/academicInstruction";
  import RiasecForm from "../../components/student/forms/riasecForm";
  import AssessmentProgress from "../../components/student/assessmentProgress";

  const STORAGE_KEY = "collegeSeekAssessmentDraft";

  function getSavedDraft() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (!saved) return null;

      return JSON.parse(saved);
    } catch (error) {
      console.error("Unable to retrieve saved assessment:", error);
      return null;
    }
  }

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
    const [currentStep, setCurrentStep] = useState(() => {
      const draft = getSavedDraft();
      const step = draft?.currentStep;

      return Number.isInteger(step) &&
      step >= 0 &&
      step < AssessmentFlow.length
        ? step
        : 0;
      });

    const [answers, setAnswers] = useState(() => {
      const draft = getSavedDraft();

      return draft?.answers &&
        typeof draft.answers === "object" &&
        !Array.isArray(draft.answers)
          ? draft.answers
          : {};
    });

    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
  const draft = {
    currentStep,
    answers,
  };

  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(draft)
    );
  } catch (error) {
    console.error("Unable to save assessment:", error);
  }
}, [currentStep, answers]);

    const isLastStep = currentStep === AssessmentFlow.length - 1;

    const handleNext = async () => {
  if (!isLastStep) {
    setCurrentStep(currentStep + 1);
    return;
  }

  try {
    setIsSubmitting(true);
    localStorage.removeItem(STORAGE_KEY);

  } catch (error) {
    console.error("Assessment submission failed:", error);
  } finally {
    setIsSubmitting(false);
  }
};

    const handleBack = () => {
      if (currentStep > 0) {
        setCurrentStep(currentStep - 1);
      }
    };

    const handleAnswer = (id, value) => {
      setAnswers((prev) => ({ ...prev, [id]: value }))
    };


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
