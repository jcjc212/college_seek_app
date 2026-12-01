import { Dropdown, Form, Button } from "react-bootstrap";
import { useState, useEffect } from "react";

function ResultFilter({ startDate, setStartDate, endDate, setEndDate }) {
  const [tempStartDate, setTempStartDate] = useState(startDate);
  const [tempEndDate, setTempEndDate] = useState(endDate);

  useEffect(() => {
    setTempStartDate(startDate);
    setTempEndDate(endDate);
  }, [startDate, endDate]);

  const handleApply = () => {
    setStartDate(tempStartDate);
    setEndDate(tempEndDate);
  };

  const handleClear = () => {
    setTempStartDate("");
    setTempEndDate("");

    setStartDate("");
    setEndDate("");
  };
  return (
    <Dropdown>
      <Dropdown.Toggle className="text-white" size="sm">
        <i className="bi bi-filter p-1"></i>
        Filter
      </Dropdown.Toggle>
      <Dropdown.Menu className="p-3">
        <Form className="d-flex flex-column gap-3">
          <Form.Group>
            <Form.Label>Date</Form.Label>

            <div className="d-flex gap-2 align-items-center">
              <Form.Control
                type="date"
                placeholder="start"
                value={tempStartDate}
                size="sm"
                onChange={(event) => setTempStartDate(event.target.value)}
              />

              <span>–</span>

              <Form.Control
                type="date"
                placeholder="end"
                value={tempEndDate}
                size="sm"
                onChange={(event) => setTempEndDate(event.target.value)}
              />
            </div>
          </Form.Group>
        </Form>
        <div className="d-flex gap-2 mt-3">
          <Button variant="outline-primary" size="sm" onClick={handleClear}>
            Clear
          </Button>

          <Button variant="primary" size="sm" onClick={handleApply}>
            Apply
          </Button>
        </div>
      </Dropdown.Menu>
    </Dropdown>
  );
}

export default ResultFilter;
