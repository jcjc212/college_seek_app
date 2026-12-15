import { Dropdown, Form, Button } from "react-bootstrap";
import { useState, useEffect } from "react";

function UniversityFilter({
  selectedLocation,
  setSelectedLocation,
  selectedType = [],
  setSelectedType = () => {},
}) {
  const [tempLocation, setTempLocation] = useState(selectedLocation);
  const [tempType, setTempType] = useState(selectedType);

  useEffect(() => {
    setTempLocation(selectedLocation);
    setTempType(selectedType);
  }, [selectedLocation, selectedType]);

  const handleLocationChange = (event) => {
    if (event.target.checked) {
      setTempLocation([...tempLocation, event.target.value]);
    } else {
      setTempLocation(
        tempLocation.filter((location) => location !== event.target.value),
      );
    }
  };

  const handleTypeChange = (event) => {
    if (event.target.checked) {
      setTempType([...tempType, event.target.value]);
    } else {
      setTempType(tempType.filter((type) => type !== event.target.value));
    }
  };

  const handleApply = () => {
    setSelectedLocation(tempLocation);
    setSelectedType(tempType);
  };

  const handleClear = () => {
    setTempLocation([]);
    setTempType([]);

    setSelectedLocation([]);
    setSelectedType([]);
  };

  return (
    <Dropdown>
      <Dropdown.Toggle className="text-white" variant="primary" size="sm">
        <i className="bi bi-filter p-1"></i>
        Filter
      </Dropdown.Toggle>
      <Dropdown.Menu className=" filter-menu p-3">
        <Form className="d-flex flex-column gap-3">
          <Form.Group>
            <Form.Label>Location</Form.Label>
            <Form.Check
              type="checkbox"
              label="Biñan"
              value="Biñan"
              checked={tempLocation.includes("Biñan")}
              onChange={handleLocationChange}
            />

            <Form.Check
              type="checkbox"
              label="Santa Rosa"
              value="Santa Rosa"
              checked={tempLocation.includes("Santa Rosa")}
              onChange={handleLocationChange}
            />

            <Form.Check
              type="checkbox"
              label="Cabuyao"
              value="Cabuyao"
              checked={tempLocation.includes("Cabuyao")}
              onChange={handleLocationChange}
            />

            <Form.Check
              type="checkbox"
              label="Calamba"
              value="Calamba"
              checked={tempLocation.includes("Calamba")}
              onChange={handleLocationChange}
            />
          </Form.Group>

          <Form.Group>
            <Form.Label>Type</Form.Label>
            <Form.Check
              type="checkbox"
              label="LUC"
              value="LUC"
              checked={tempType.includes("LUC")}
              onChange={handleTypeChange}
            />

            <Form.Check
              type="checkbox"
              label="SUC"
              value="SUC"
              checked={tempType.includes("SUC")}
              onChange={handleTypeChange}
            />

            <Form.Check
              type="checkbox"
              label="Private"
              value="Private"
              checked={tempType.includes("Private")}
              onChange={handleTypeChange}
            />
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

export default UniversityFilter;
