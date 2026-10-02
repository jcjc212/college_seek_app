import { submissions, programs, universities } from "../../mockData";
import { useState } from "react";
import { Form } from "react-bootstrap";

function SearchBar({ search, setSearch, placeholder }) {
  const handleInputChange = (event) => {
    setSearch(event.target.value);
  };

  return (
    <div className="rounded border overflow-hidden bg-white py-1 px-2 d-flex gap-2 w-25 search-bar">
      <i className="bi bi-search search-icon"></i>
      <Form.Control
        className="bg-white border-0 text-dark p-0 custom-placeholder"
        type="text"
        value={search}
        onChange={handleInputChange}
        placeholder={placeholder}
      />
    </div>
  );
}

export default SearchBar;
