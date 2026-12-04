import { Container } from "react-bootstrap";
import SearchBar from "../../components/common/SearchBar";
import ResultFilter from "../../components/admin/ResultFilter";
import SubTable from "../../components/admin/SubTable";
import TablePage from "../../components/admin/TablePage";
import "../../admin.css";
import { useState, useEffect } from "react";
import { adminFetch } from "../../utils/api";
import LoadingSpinner from "../../components/common/LoadingSpinner";

function AdminSubmissionsPage() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    adminFetch("/admin/submissions/")
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Request failed (${res.status})`);
        }
        return res.json();
      })
      .then((data) => setSubmissions(Array.isArray(data) ? data : []))
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, startDate, endDate, entriesPerPage]);

  const filteredSubmissions = submissions.filter((submission) => {
    const matchesSearch = (submission.result_id || "")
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

  if (loading) {
    return (
      <Container className="py-4 px-3 px-md-5 d-flex gap-4 flex-column admin-pages">
        <LoadingSpinner message="Loading submissions..." fullScreen={true} />;
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="py-4 px-3 px-md-5 d-flex gap-4 flex-column admin-pages">
        <p className="text-center text-danger my-5">Error: {error.message}</p>
      </Container>
    );
  }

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
