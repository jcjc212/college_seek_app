import { submissions, programs, universities } from "../../mockData";
import { useState } from "react";
import { Form } from "react-bootstrap";

function SearchBar({ search, setSearch, placeholder }) {
  const handleInputChange = (event) => {
    setSearch(event.target.value);
  };

  return (
    <div className="rounded border overflow-hidden bg-white py-0 px-1 d-flex gap-2 w-md-25 w-50 search-bar align-items-center">
      <i className="bi bi-search search-icon"></i>
      <Form.Control
        className="bg-white border-0 text-dark p-0"
        type="text"
        value={search}
        onChange={handleInputChange}
        placeholder={placeholder}
        size="sm"
      />
    </div>
  );
}

export default SearchBar;
