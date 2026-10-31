import { Container } from "react-bootstrap";
import SearchBar from "../../components/common/SearchBar";
import ResultFilter from "../../components/admin/ResultFilter";
import SubTable from "../../components/admin/SubTable";
import TablePage from "../../components/admin/TablePage";
import "../../Admin.css";
import { useState } from "react";
import { submissions } from "../../mockData";

function AdminSubmissionsPage() {
  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const filteredSubmissions = submissions.filter((submission) => {
    const matchesSearch = submission.id
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesDate =
      (startDate !== "" ? submission.dateSubmitted >= startDate : true) &&
      (endDate !== "" ? submission.dateSubmitted <= endDate : true);

    return matchesSearch && matchesDate;
  });

  const startIndex = (currentPage - 1) * entriesPerPage;
  const endIndex = startIndex + entriesPerPage;
  const totalEntries = filteredSubmissions.length;

  const displayedSubmissions = filteredSubmissions.slice(startIndex, endIndex);
  return (
    <Container className="py-4 px-3 px-md-5 d-flex gap-4 flex-column admin-pages">
      <div className="d-flex gap-1 flex-column text-start">
        <h5 className="d-flex justify-content-start admin-heading m-0">
          Recommendation Results
        </h5>
        <p className="d-flex justify-content-start admin-subheading">
          List of all the recommendation results received by students.
        </p>
      </div>
      <hr className="w-100 my-0 divider" />
      <div className="d-flex flex-column gap-2">
        <div className="d-flex justify-content-between align-items-center">
          <SearchBar
            search={search}
            setSearch={setSearch}
            placeholder="Search Result ID..."
          />
          <ResultFilter
            startDate={startDate}
            setStartDate={setStartDate}
            endDate={endDate}
            setEndDate={setEndDate}
          />
        </div>
        <SubTable submissions={displayedSubmissions} />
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

export default AdminSubmissionsPage;
