import { Form, Row, Col } from 'react-bootstrap'

const CATEGORY_LABELS = {
  core: "Core Subjects",
  applied: "Applied Subjects",
  specialized: "Specialized Subjects",
};

export const GRADE_BANDS = [
  { value: "90-100", label: "90–100" },
  { value: "85-89", label: "85–89" },
  { value: "80-84", label: "80–84" },
  { value: "75-79", label: "75–79" },
  { value: "below-75", label: "Below 75" },
];

function ShsSubject({ subjects, grades, onGrade }) {
    return(
        <>
        {Object.entries(CATEGORY_LABELS).map(([category, label]) => {
            const categorySubjects = subjects.filter(
                (subject) => subject.category === category
            );
                
            if (categorySubjects.length === 0) return null;
            
        return (
            <div className = "m-2" key={category}>
                <h4>{label}</h4>
                <div className = "border border-primary-subtle p-3">
                    {categorySubjects.map((subject) => {
                        const key = `subject-${subject.id}`;

                        return (
                            <div key={subject.id} className="m-3">
                                <p className="fw-bold mb-1">{subject.name}</p>
                                
                                <div className="d-flex flex-wrap gap-3">
                                {GRADE_BANDS.map((band) => (
                                    <Form.Check
                                    key={band.value}
                                    inline
                                    type="radio"
                                    label={band.label}
                                    name={key}
                                    id={`${key}-${band.value}`}
                                    checked={grades[key] === band.value}
                                    onChange={() => onGrade(key, band.value)}
                                    />
                                ))}
                                </div>
                            </div>
                        );
                     })}
                </div>
            </div>
        );
      })}
    </>
    );
}

export default ShsSubject;