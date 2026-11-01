import { useState } from 'react';
import { HollandCode, RiasecGraph, SeeMore, RealisticCard } from "./RiasecInfo";

function RiasecPage() {
    const riasecFlow = [HollandCode, RiasecGraph, SeeMore, RealisticCard]
    const [currentStep, setCurrentStep] = useState(0);

    const handleNextButton = () => {
        setCurrentStep((prev) => prev + 1);
    };
    const handleBackButton = () => {
        setCurrentStep((prev) => prev - 1);
    };
  
    const CurrentPage = riasecFlow[currentStep];
  
    return (
        <CurrentPage 
            onNext = {handleNextButton}
            onBack = {handleBackButton}
            isFirstStep={currentStep === 0}
            isLastStep={currentStep === riasecFlow.length - 1}
        />
  );
}

export default RiasecPage;
