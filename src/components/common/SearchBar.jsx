function SearchBar({ searchQuery, setSearchQuery }) {
  const handleInputChange = (event) => {
    setSearchQuery(event.target.value);
  };

  {/* Will be adding props para maedit yung placeholder depending san lalagay */}
  return (
    <div className = "rounded border overflow-hidden bg-white py-1 px-2 d-flex gap-2 w-25">
      <i className="bi bi-search search-icon"></i>
      <input
        className = "bg-white border-0 text-dark"
        type="text"
        placeholder="Search..."
        value={searchQuery}
        onChange={handleInputChange}
      />
    </div>
  );
}

export default SearchBar;