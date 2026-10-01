import {Container} from "react-bootstrap";
import SearchBar from '../../components/common/SearchBar';
import SubTable from '../../components/admin/SubTable';
import TablePage from '../../components/admin/TablePage';
import "../../Admin.css";
import { useState } from 'react';
import { submissions } from "../../mockData";

function AdminSubmissionsPage() {

  const [search, setSearch] = useState("");
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const filteredSubmissions = submissions.filter((submission) =>
    submission.id.toLowerCase().includes(search.toLowerCase())
  );

<<<<<<< Updated upstream
    const displayedSubmissions =
    filteredSubmissions.slice(0, entriesPerPage);
=======
  const startIndex = (currentPage - 1) * entriesPerPage;
  const endIndex = startIndex + entriesPerPage;
  const totalEntries = filteredSubmissions.length;

  const displayedSubmissions = filteredSubmissions.slice(0, entriesPerPage);
>>>>>>> Stashed changes
  return (

    <Container className="py-4 px-5 d-flex gap-4 flex-column">
      <div className = "d-flex gap-1 flex-column">
      <h5 className="d-flex justify-content-start admin-heading m-0">Submissions List</h5>
      <p className="d-flex justify-content-start admin-subheading">List of all the submissions made by the students.</p>
      </div>
      <hr className="w-100 my-0 divider" />
<<<<<<< Updated upstream
      <div className = "d-flex flex-column gap-2">
      <SearchBar
        search={search}
        setSearch={setSearch}
        placeholder = "Search Result ID..." />
      <SubTable submissions={displayedSubmissions} />
      <TablePage entriesPerPage={entriesPerPage} setEntriesPerPage={setEntriesPerPage} />
=======
      <div className="d-flex flex-column gap-2">
        <SearchBar
          search={search}
          setSearch={setSearch}
          placeholder="Search Result ID..."
        />
        <SubTable submissions={displayedSubmissions} />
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

export default AdminSubmissionsPage;