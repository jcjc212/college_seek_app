import { Form } from "react-bootstrap";

const OPTIONS = [
  { value: 0, label: "Strongly Dislike" },
  { value: 1, label: "Dislike" },
  { value: 2, label: "Unsure" },
  { value: 3, label: "Like" },
  { value: 4, label: "Strongly Like" },
];

function AssessmentForm({ questionID, value, onChange }) {
  return (
    <Form className="text-primary-emphasis">
      <div className="d-flex flex-md-row flex-column">
        {OPTIONS.map((option) => (
          <Form.Check
            key={option.value}
            inline
            type="radio"
            label={option.label}
            name={`question-${questionID}`}
            id={`question-${questionID}-${option.value}`}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
        ))}
      </div>
    </Form>
  );
}

export default AssessmentForm;
