import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import PrivacyConsent from "../../components/student/forms/privacyConsent";
import PersonalInterest from "../../components/student/forms/personalInterest";
import {
  AcademicStrand,
  Grade11Standing,
  Grade12Standing,
} from "../../components/student/forms/academicInformation";
import AcademicInstruction from "../../components/student/forms/academicInstruction";
import RiasecForm from "../../components/student/forms/riasecForm";
import AssessmentProgress from "../../components/student/assessmentProgress";
import {
  Storage_Key,
  Legacy_Storage_Key,
  clearAssessmentDraft,
} from "../../components/student/assessmentDraft";
import { authHeaders } from "../../components/student/authContext";

const QUESTIONS_PER_PAGE = 5;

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
    if (localStorage.getItem(Legacy_Storage_Key) !== null) {
      localStorage.removeItem(Legacy_Storage_Key);
    }

    const saved = localStorage.getItem(Storage_Key);
    if (!saved) return null;

    return JSON.parse(saved);
  } catch (error) {
    console.error("Unable to retrieve saved assessment:", error);
    return null;
  }
}

function shuffleFixed(list, seed = 2026) {
  let s = seed;
  const nextRand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };

  const arr = [...list].sort((a, b) => a.id - b.id);

  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function AssessmentPage() {
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(() => {
    const draft = getSavedDraft();
    const step = draft?.currentStep;

    return Number.isInteger(step) && step >= 0 ? step : 0;
  });

  const [answers, setAnswers] = useState(() => {
    const draft = getSavedDraft();
    return sanitizeAnswers(draft?.answers);
  });

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

  useEffect(() => {
    setLoading(true);
    fetch(`${BASEURL}/riasecquestion/`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load questions");
        }
        return response.json();
      })
      .then((data) => setQuestions(shuffleFixed(data, 2026)))
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  }, [BASEURL]);

  const riasecPageCount = Math.max(
    1,
    Math.ceil((questions.length || 30) / QUESTIONS_PER_PAGE),
  );

  const AssessmentStages = [
    {
      label: "Privacy Consent",
      pages: [{ Page: PrivacyConsent }],
    },
    {
      label: "Personal interest",
      pages: [
        { Page: PersonalInterest },
        ...Array.from({ length: riasecPageCount }, (_, pageIndex) => ({
          Page: RiasecForm,
          props: { pageIndex },
        })),
      ],
    },
    {
      label: "Academics",
      pages: [
        { Page: AcademicInstruction },
        { Page: AcademicStrand },
        { Page: Grade11Standing },
        { Page: Grade12Standing },
      ],
    },
  ];

  const AssessmentFlow = AssessmentStages.flatMap((stage, stageIndex) =>
    stage.pages.map(({ Page, props }) => ({ Page, props, stageIndex })),
  );

  const safeStep = Math.min(currentStep, AssessmentFlow.length - 1);

  useEffect(() => {
    const draft = {
      currentStep: safeStep,
      answers,
    };

    try {
      localStorage.setItem(Storage_Key, JSON.stringify(draft));
    } catch (error) {
      console.error("Unable to save assessment:", error);
    }
  }, [safeStep, answers]);

  const isLastStep = safeStep === AssessmentFlow.length - 1;

  const handleNext = () => {
    if (!isLastStep) {
      setCurrentStep(safeStep + 1);
    }
  };

  const handleBack = () => {
    if (safeStep > 0) {
      setCurrentStep(safeStep - 1);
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

  const handleSubmitAssessment = async (payload) => {
    setIsSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`${BASEURL}/submissions/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders(),
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data?.error ||
            data?.grades?.[0] ||
            "Failed to submit assessment. Please try again.",
        );
      }

      clearAssessmentDraft();
      if (data.result_id) {
        navigate(`/results/${data.result_id}`);
      }
      return data;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  };

  const { Page: CurrentContent, props, stageIndex } = AssessmentFlow[safeStep];

  const pageIndex = props?.pageIndex;
  const pageQuestions =
    pageIndex !== undefined
      ? questions.slice(
          pageIndex * QUESTIONS_PER_PAGE,
          (pageIndex + 1) * QUESTIONS_PER_PAGE,
        )
      : [];

  return (
    <>
      <AssessmentProgress
        currentStage={stageIndex + 1}
        labels={AssessmentStages.map((stage) => stage.label)}
      />
      <CurrentContent
        key={safeStep}
        {...props}
        questions={pageQuestions}
        loading={loading}
        error={error}
        answers={answers}
        isSubmitting={isSubmitting}
        onAnswer={handleAnswer}
        onSubmitAssessment={handleSubmitAssessment}
        onNext={handleNext}
        onBack={handleBack}
        isFirstStep={safeStep === 0}
        isLastStep={isLastStep}
      />
    </>
  );
}

export default AssessmentPage;
