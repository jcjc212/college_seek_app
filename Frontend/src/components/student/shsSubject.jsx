import { Form } from "react-bootstrap";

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
  return (
    <>
      {Object.entries(CATEGORY_LABELS).map(([category, label]) => {
        const categorySubjects = subjects.filter(
          (subject) => subject.category === category,
        );

        if (categorySubjects.length === 0) return null;

        return (
          <div className="mb-4" key={category}>
            <h4 className="mb-2 text-primary">{label}</h4>
            <div>
              {categorySubjects.map((subject, index) => {
                const key = `subject-${subject.id}`;
                const isLast = index === categorySubjects.length - 1;

                return (
                  <div
                    key={subject.id}
                    className={`py-4 px-2 fs-7 md-fs-6 ${
                      isLast ? "" : "border-bottom border-secondary-subtle"
                    }`}
                  >
                    <p className="fw-bold mb-2">{subject.name}</p>

                    <div className="d-flex flex-column flex-md-row gap-3">
                      {GRADE_BANDS.map((band) => (
                        <Form.Check
                          key={band.value}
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
