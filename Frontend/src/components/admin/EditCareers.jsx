import { useState } from "react";
import { Col, Form, Button } from "react-bootstrap";

function EditCareers({ program }) {
  const [career, setCareers] = useState(program.careers);

  const handleChange = (index, value) => {
    setCareers((current) => current.map((c, i) => (i === index ? value : c)));
  };

  const handleAdd = () => {
    setCareers((current) => [...current, ""]);
  };

  const handleDelete = (index) => {
    setCareers((prev) => prev.filter((_, i) => i !== index));
  };
  return (
    <Col className="d-flex flex-column gap-2">
      {career.map((career, index) => (
        <div key={index} className="d-flex gap-2">
          <Form.Control
            value={career}
            type="text"
            defaultValue={career}
            onChange={(e) => handleChange(index, e.target.value)}
            size="sm"
          />
          <Button
            className="align-self-end border-0 text-danger"
            variant="transparent"
            size="sm"
            onClick={() => handleDelete(index)}
          >
            <i className="bi bi-trash" />
          </Button>
        </div>
      ))}

      <Button
        variant="outline-primary"
        size="sm"
        className="align-self-start"
        onClick={handleAdd}
      >
        Add Career
      </Button>
    </Col>
  );
}

export default EditCareers;
