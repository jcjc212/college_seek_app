import { Container } from "react-bootstrap";
import SearchBar from "../../components/common/SearchBar";
import ResultFilter from "../../components/admin/ResultFilter";
import SubTable from "../../components/admin/SubTable";
import TablePage from "../../components/admin/TablePage";
import "../../Admin.css";
import { useState, useEffect } from "react";
import { adminFetch } from "../../utils/api";

function AdminSubmissionsPage() {
  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    adminFetch("/api/admin/submissions/")
      .then((res) => {
        if (!res.ok) throw new Error(`Server returned ${res.status}`);
        return res.json();
      })
      .then(setSubmissions)
      .catch((err) => {
        console.error("Failed to load submissions:", err);
        setError("Could not load results.");
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredSubmissions = submissions.filter((submission) => {
    const matchesSearch = submission.result_id
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesDate =
      (startDate !== "" ? submission.date_submitted >= startDate : true) &&
      (endDate !== "" ? submission.date_submitted <= endDate : true);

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
        {loading && <p className="text-muted">Loading results...</p>}
        {error && <p className="text-danger">{error}</p>}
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
