import React from 'react';
import { Dropdown } from 'react-bootstrap';

function Filter() {
  return (
    <Dropdown>
      <Dropdown.Toggle className ="text-white">
        <i className="bi bi-filter p-1"></i>
        Filter
      </Dropdown.Toggle>
      <Dropdown.Menu>
        <Dropdown.Item href="#">Biñan</Dropdown.Item>
        <Dropdown.Item href="#">Sta.Rosa</Dropdown.Item>
        <Dropdown.Item href="#">Cabuyao</Dropdown.Item>
      </Dropdown.Menu>
     </Dropdown>
  );
}

export default Filter;
