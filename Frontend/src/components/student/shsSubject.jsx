import { Form, Row, Col } from 'react-bootstrap'

const CATEGORY_LABELS = {
  core: "Core Subjects",
  applied: "Applied Subjects",
  specialized: "Specialized Subjects",
};

function ShsSubject({ subjects, gradeLevel, grades, onGrade }) {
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
                            <Form.Group key={subject.id} controlId={key} className = "m-3">
                                <Row>
                                    <Col sm="2">
                                        <Form.Control
                                        type="number"
                                        min={0}
                                        max={100}
                                        value={grades[key] ?? ""}
                                        onChange={(e) => onGrade(key, e.target.value)}
                                        />
                                    </Col>

                                    <Col sm="10">
                                        <Form.Label>{subject.name}</Form.Label>
                                    </Col>
                                </Row>
                            </Form.Group>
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