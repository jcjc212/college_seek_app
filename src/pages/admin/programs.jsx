import {Container} from "react-bootstrap";
import "../../Admin.css";
import SearchBar from '../../components/common/SearchBar';
import ProgTable from '../../components/admin/ProgTable';
import TablePage from '../../components/admin/TablePage';
import { useState } from 'react';
import { programs } from "../../mockData";

function AdminProgramsPage() {
  const [search, setSearch] = useState ("");
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const filteredPrograms = programs.filter((program) =>
    program.name.toLowerCase().includes(search.toLowerCase()));

<<<<<<< Updated upstream
  const displayedPrograms =
    filteredPrograms.slice(0, entriesPerPage);
=======
  const startIndex = (currentPage - 1) * entriesPerPage;
  const endIndex = startIndex + entriesPerPage;
  const totalEntries = filteredPrograms.length;

  const displayedPrograms = filteredPrograms.slice(0, entriesPerPage);
>>>>>>> Stashed changes
  return (
    <Container className="py-4 px-5 d-flex gap-4 flex-column">
      <div className = "d-flex gap-1 flex-column">
      <h5 className="d-flex justify-content-start admin-heading m-0">Programs List</h5>
      <p className="d-flex justify-content-start admin-subheading">List of all the programs in the system.</p>
      </div>
      <hr className="w-100 my-0 divider" />
<<<<<<< Updated upstream
      <div className = "d-flex flex-column gap-2">
      <SearchBar
        search = {search}
        setSearch = {setSearch}
        placeholder = "Search Programs..." />
      <ProgTable programs = {displayedPrograms} />
      <TablePage entriesPerPage={entriesPerPage} setEntriesPerPage={setEntriesPerPage} />
=======
      <div className="d-flex flex-column gap-2">
        <SearchBar
          search={search}
          setSearch={setSearch}
          placeholder="Search Programs..."
        />
        <ProgTable programs={displayedPrograms} />
        <TablePage
          entriesPerPage={entriesPerPage}
          setEntriesPerPage={setEntriesPerPage}
          setCurrentPage={setCurrentPage}
          currentPage={currentPage}
          totalEntries={totalEntries}
        />
>>>>>>> Stashed changes
      </div>
    </Container>
  );
}

export default AdminProgramsPage;
