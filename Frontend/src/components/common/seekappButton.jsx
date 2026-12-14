import React from 'react';
import { Button } from 'react-bootstrap';

export function NextButton({ onNext, disabled }) {
    return (
        <Button
            type="button"
            variant="brand"
            onClick={onNext}
            disabled={disabled}
            className="fs-6 fw-bold p-2 text-white">
            Next &#8594;
        </Button>
    );
}

export function BackButton({ onBack }) {
    return (
        <Button
            type="button"
            variant="transparent"
            onClick={onBack}
            className="me-2">
            &#8592; Back
        </Button>
    );
}

export function ViewResult({ onNext, disabled }) {
    return (
        <Button
            type="button"
            variant="brand"
            onClick={onNext}
            disabled={disabled}
            className="fs-6 fw-bold p-2 text-white">
            View Result
        </Button>
    );
}

export function SendButton({ disabled }) {
  return (
    <Button
      type="submit"
      variant="brand"
      className="text-white"
      disabled={disabled}
    >
      {disabled ? "Sending..." : "Send"}
    </Button>
  );
}

export function RetakeButton({handleRetakeAssessment}){
    return (
        <Button 
        variant = "brand" 
        className = "mb-5 text-white" 
        onClick={handleRetakeAssessment}>
            Retake Assessment
        </Button>
    );
}

export function MapButton () {
    return (
        <Button 
        variant = "brand" 
        className = "mb-5 text-white" 
        >
            View Map
        </Button>
    );
}

export function ListButton () {
    return (
        <Button 
        variant = "brand" 
        className = "mb-5 text-white" 
        >
            View List
        </Button>
    );
}