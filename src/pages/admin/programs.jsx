import { Container } from "react-bootstrap";
import "../../Admin.css";
import SearchBar from "../../components/common/SearchBar";
import ProgTable from "../../components/admin/ProgTable";
import TablePage from "../../components/admin/TablePage";
import { useState } from "react";
import { programs } from "../../mockData";

function AdminProgramsPage() {
  const [search, setSearch] = useState("");
  const [entriesPerPage, setEntriesPerPage] = useState(10);

  const filteredPrograms = programs.filter((program) =>
    program.name.toLowerCase().includes(search.toLowerCase()),
  );

  const displayedPrograms = filteredPrograms.slice(0, entriesPerPage);
  return (
    <Container className="py-4 px-5 d-flex gap-4 flex-column admin-pages">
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
        <ProgTable programs={displayedPrograms} />
        <TablePage
          entriesPerPage={entriesPerPage}
          setEntriesPerPage={setEntriesPerPage}
        />
      </div>
    </Container>
  );
}

export default AdminProgramsPage;
