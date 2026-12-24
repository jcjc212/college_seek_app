import { Dropdown, Form, Button } from "react-bootstrap";
import { useState, useEffect } from "react";

const STRAND_OPTIONS = [
  "STEM",
  "ABM",
  "HUMSS",
  "ICT",
  "HE",
  "IA",
  "GAS",
  "TVL",
];

const SCHOOL_YEAR_OPTIONS = [
  "2026-2027",
  "2025-2026",
  "2024-2025",
  "2023-2024",
];

function StudentFilter({
  viewMode = "active",
  selectedStrands = [],
  setSelectedStrands = () => {},
  schoolYear = "",
  setSchoolYear = () => {},
}) {
  const [tempStrands, setTempStrands] = useState(selectedStrands);
  const [tempSchoolYear, setTempSchoolYear] = useState(schoolYear);

  const showSchoolYear = viewMode === "alumni" || viewMode === "archived";

  useEffect(() => {
    setTempStrands(selectedStrands);
    setTempSchoolYear(schoolYear);
  }, [selectedStrands, schoolYear]);

  const handleStrandChange = (event) => {
    const { value, checked } = event.target;
    if (checked) {
      setTempStrands([...tempStrands, value]);
    } else {
      setTempStrands(tempStrands.filter((strand) => strand !== value));
    }
  };

  const handleApply = () => {
    setSelectedStrands(tempStrands);
    if (showSchoolYear) {
      setSchoolYear(tempSchoolYear);
    }
  };

  const handleClear = () => {
    setTempStrands([]);
    setTempSchoolYear("");

    setSelectedStrands([]);
    setSchoolYear("");
  };

  return (
    <Dropdown>
      <Dropdown.Toggle className="text-white" variant="primary" size="sm">
        <i className="bi bi-filter p-1"></i>
        Filter
      </Dropdown.Toggle>

      <Dropdown.Menu className="filter-menu p-3">
        <Form className="d-flex flex-column gap-3">
          <Form.Group>
            <Form.Label>Strand</Form.Label>
            {STRAND_OPTIONS.map((strand) => (
              <Form.Check
                key={strand}
                type="checkbox"
                label={strand}
                value={strand}
                checked={tempStrands.includes(strand)}
                onChange={handleStrandChange}
              />
            ))}
          </Form.Group>

          {showSchoolYear && (
            <Form.Group>
              <Form.Label>School Year</Form.Label>
              <Form.Select
                size="sm"
                value={tempSchoolYear}
                onChange={(e) => setTempSchoolYear(e.target.value)}
              >
                <option value="">All School Years</option>
                {SCHOOL_YEAR_OPTIONS.map((sy) => (
                  <option key={sy} value={sy}>
                    {sy}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          )}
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

export default StudentFilter;
