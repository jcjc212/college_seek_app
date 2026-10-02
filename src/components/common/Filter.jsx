import React from 'react';
import { Dropdown, Form, Button } from 'react-bootstrap';

function Filter() {
  return (
    <Dropdown>
      <Dropdown.Toggle variant = "transparent">
        <i className="bi bi-filter p-1"></i>
        Filter
      </Dropdown.Toggle>
      <Dropdown.Menu className=" filter-menu p-3">
        <Form className="d-flex flex-column gap-3">
          <Form.Group>
            <Form.Label>Location</Form.Label>
            <Form.Check type="checkbox" label="Biñan" value="Biñan"/>

            <Form.Check type="checkbox" label="Santa Rosa" value="Santa Rosa"/>

            <Form.Check type="checkbox" label="Cabuyao" value="Cabuyao"/>

            <Form.Check type="checkbox" label="Calamba" value="Calamba"/>
          </Form.Group>
          <Form.Group>
            <Form.Label>Tuition Range</Form.Label>

            <div className="d-flex gap-2 align-items-center">
              <Form.Control type="number" placeholder="Min" className = "custom-placeholder"/>

              <span>–</span>

              <Form.Control type="number" placeholder="Max" className = "custom-placeholder"/>
            </div>
          </Form.Group>
        </Form>
        <div className="d-flex gap-2 mt-3">
          <Button variant="outline-primary" size="sm">
            Clear
          </Button>

          <Button variant="primary" size="sm">
            Apply
          </Button>
        </div>
      </Dropdown.Menu>
     </Dropdown>
  );
}

export default Filter;
