import { Dropdown, Form, Button } from "react-bootstrap";
import { useState, useEffect } from "react";
function UniversityFilter({
  selectedLocation,
  setSelectedLocation,
  minTuition,
  setMinTuition,
  maxTuition,
  setMaxTuition,
  showOpen,
  setShowOpen,
  showClosed,
  setShowClosed,
}) {
  const [tempLocation, setTempLocation] = useState(selectedLocation);

  useEffect(() => {
    setTempLocation(selectedLocation);
  }, [selectedLocation]);

  const handleLocationChange = (event) => {
    if (event.target.checked) {
      setTempLocation([...tempLocation, event.target.value]);
    } else {
      setTempLocation(
        tempLocation.filter((location) => location !== event.target.value),
      );
    }
  };

  const handleApply = () => {
    setSelectedLocation(tempLocation);
  };

  const handleClear = () => {
    setTempLocation([]);

    setSelectedLocation([]);
  };
  return (
    <Dropdown>
      <Dropdown.Toggle className="text-white" size="sm">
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
{
  /*import { Dropdown, Form, Button } from "react-bootstrap";
import { useState, useEffect } from "react";
function UniversityFilter({
  selectedLocation,
  setSelectedLocation,
  minTuition,
  setMinTuition,
  maxTuition,
  setMaxTuition,
  showOpen,
  setShowOpen,
  showClosed,
  setShowClosed,
}) {
  const [tempLocation, setTempLocation] = useState(selectedLocation);
  const [tempMinTuition, setTempMinTuition] = useState(minTuition);
  const [tempMaxTuition, setTempMaxTuition] = useState(maxTuition);

  useEffect(() => {
    setTempLocation(selectedLocation);
    setTempMinTuition(minTuition);
    setTempMaxTuition(maxTuition);
  }, [selectedLocation, minTuition, maxTuition]);

  const handleLocationChange = (event) => {
    if (event.target.checked) {
      setTempLocation([...tempLocation, event.target.value]);
    } else {
      setTempLocation(
        tempLocation.filter((location) => location !== event.target.value),
      );
    }
  };

  const handleApply = () => {
    setSelectedLocation(tempLocation);
    setMinTuition(tempMinTuition);
    setMaxTuition(tempMaxTuition);
  };

  const handleClear = () => {
    setTempLocation([]);
    setTempMinTuition("");
    setTempMaxTuition("");

    setSelectedLocation([]);
    setMinTuition("");
    setMaxTuition("");
  };
  return (
    <Dropdown>
      <Dropdown.Toggle className="text-white" size="sm">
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
            <Form.Label>Tuition Range</Form.Label>

            <div className="d-flex gap-2 align-items-center">
              <Form.Control
                type="number"
                placeholder="Min"
                value={tempMinTuition}
                onChange={(event) => setTempMinTuition(event.target.value)}
              />

              <span>–</span>

              <Form.Control
                type="number"
                placeholder="Max"
                value={tempMaxTuition}
                onChange={(event) => setTempMaxTuition(event.target.value)}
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
}*/
}

export default UniversityFilter;
