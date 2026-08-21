import React from 'react';
import { Button } from 'react-bootstrap';

export function NextButton({ onNext, disabled }) {
    return (
        <Button
            type="button"
            variant="primary"
            onClick={onNext}
            disabled={disabled}
            className="fs-6 fw-bold p-2">
            Next &#8594;
        </Button>
    );
}

export function BackButton({ onBack }) {
    return (
        <Button
            type="button"
            variant="primary"
            onClick={onBack}
            className="me-2">
            &#8592; Back
        </Button>
    );
}