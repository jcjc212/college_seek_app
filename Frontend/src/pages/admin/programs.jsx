import { Container } from "react-bootstrap";
import "../../Admin.css";
import SearchBar from "../../components/common/SearchBar";
import ProgTable from "../../components/admin/ProgTable";
import TablePage from "../../components/admin/TablePage";
import { useState, useEffect } from "react";

const BASE = import.meta.env.VITE_DJANGO_BASE_URL;

function AdminProgramsPage() {
  const [search, setSearch] = useState("");
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [programs, setPrograms] = useState([]);

  const loadPrograms = () => {
    fetch(`${BASE}/api/admin/programs/`)
      .then((res) => res.json())
      .then((data) => setPrograms(data));
  };

  useEffect(() => {
    loadPrograms();
  }, []);
  const filteredPrograms = programs.filter((program) =>
    program.name.toLowerCase().includes(search.toLowerCase()),
  );

  const startIndex = (currentPage - 1) * entriesPerPage;
  const endIndex = startIndex + entriesPerPage;
  const totalEntries = filteredPrograms.length;

  const displayedPrograms = filteredPrograms.slice(startIndex, endIndex);
  return (
    <Container className="py-4 px-3 px-md-5 d-flex gap-4 flex-column">
      <div className="d-flex gap-1 flex-column">
        <h5 className="d-flex justify-content-start admin-heading m-0">
          Program List
        </h5>
        <p className="d-flex justify-content-start admin-subheading">
          List of all the programs in the system.
        </p>
      </div>
      <hr className="w-100 my-0 divider" />
      <div className="d-flex flex-column gap-2">
        <SearchBar
          search={search}
          setSearch={setSearch}
          placeholder="Search Programs..."
        />
        <ProgTable programs={displayedPrograms} onRefresh={loadPrograms} />
        <TablePage
          entriesPerPage={entriesPerPage}
          setEntriesPerPage={setEntriesPerPage}
          setCurrentPage={setCurrentPage}
          currentPage={currentPage}
          totalEntries={totalEntries}
        />
      </div>
    </Container>
  );
}

export default AdminProgramsPage;
