import React from "react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import PrivacyConsent from "../../components/student/forms/privacyConsent";
import PersonalInterest from "../../components/student/forms/personalInterest";
import AcademicInformation from "../../components/student/forms/academicInformation";
import AcademicInstruction from "../../components/student/forms/academicInstruction";
import RiasecForm from "../../components/student/forms/riasecForm";
import AssessmentProgress from "../../components/student/assessmentProgress";

const LEGACY_STORAGE_KEY = "collegeSeekAssessmentDraft";
const STORAGE_KEY = "collegeSeekAssessmentDraft_v2";

function sanitizeAnswers(rawAnswers) {
  if (
    !rawAnswers ||
    typeof rawAnswers !== "object" ||
    Array.isArray(rawAnswers)
  ) {
    return {};
  }

  const cleaned = {};
  for (const [key, val] of Object.entries(rawAnswers)) {
    // Numeric question IDs are RIASEC answers (0-4 scale)
    if (/^\d+$/.test(key) && typeof val === "number" && Number.isFinite(val)) {
      cleaned[key] = Math.min(4, Math.max(0, Math.round(val)));
    } else {
      cleaned[key] = val;
    }
  }
  return cleaned;
}

function getSavedDraft() {
  try {
    // Discard any pre-0-to-4 draft left in student browsers
    if (localStorage.getItem(LEGACY_STORAGE_KEY) !== null) {
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    }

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

    return Number.isInteger(step) && step >= 0 && step < AssessmentFlow.length
      ? step
      : 0;
  });

  const [answers, setAnswers] = useState(() => {
    const draft = getSavedDraft();
    return sanitizeAnswers(draft?.answers);
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const draft = {
      currentStep,
      answers,
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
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
    const safeValue =
      /^\d+$/.test(String(id)) &&
      typeof value === "number" &&
      Number.isFinite(value)
        ? Math.min(4, Math.max(0, Math.round(value)))
        : value;

    setAnswers((prev) => ({ ...prev, [id]: safeValue }));
  };

  const {
    Page: CurrentContent,
    props,
    stageIndex,
  } = AssessmentFlow[currentStep];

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
