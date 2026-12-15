import { Container, Button, Modal } from "react-bootstrap";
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
  const [selectedIds, setSelectedIds] = useState([]);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkDeleting, setBulkDeleting] = useState(false);

  const fetchSubmissions = () => {
    adminFetch("/admin/submissions/")
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Request failed (${res.status})`);
        }
        return res.json();
      })
      .then((data) => {
        setSubmissions(Array.isArray(data) ? data : []);
        setSelectedIds([]);
      })
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchSubmissions();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
    setSelectedIds([]);
  }, [search, startDate, endDate, entriesPerPage]);

  useEffect(() => {
    setSelectedIds([]);
  }, [currentPage]);

  const handleToggleSelect = (resultId) => {
    setSelectedIds((prev) =>
      prev.includes(resultId)
        ? prev.filter((id) => id !== resultId)
        : [...prev, resultId],
    );
  };

  const handleToggleSelectAll = (pageIds) => {
    const allSelected =
      pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    setBulkDeleting(true);
    try {
      const res = await adminFetch("/admin/submissions/bulk-delete/", {
        method: "POST",
        body: JSON.stringify({ result_ids: selectedIds }),
      });
      if (res.ok) {
        setShowBulkModal(false);
        fetchSubmissions();
      }
    } catch (err) {
      console.error("Failed to bulk delete results:", err);
    } finally {
      setBulkDeleting(false);
    }
  };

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
        <LoadingSpinner message="Loading results..." fullScreen={true} />;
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
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div style={{ width: "100%", maxWidth: "200px" }}>
            <SearchBar
              search={search}
              setSearch={setSearch}
              placeholder="Search..."
            />
          </div>
          <div className="d-flex align-items-center gap-2">
            {selectedIds.length > 0 && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setShowBulkModal(true)}
              >
                <i className="bi bi-trash-fill me-1"></i>
                Delete Selected ({selectedIds.length})
              </Button>
            )}
            <ResultFilter
              startDate={startDate}
              setStartDate={setStartDate}
              endDate={endDate}
              setEndDate={setEndDate}
            />
          </div>
        </div>
        <SubTable
          submissions={displayedSubmissions}
          onRefresh={fetchSubmissions}
          selectedIds={selectedIds}
          onToggleSelect={handleToggleSelect}
          onToggleSelectAll={handleToggleSelectAll}
        />
        <TablePage
          entriesPerPage={entriesPerPage}
          setEntriesPerPage={setEntriesPerPage}
          setCurrentPage={setCurrentPage}
          currentPage={currentPage}
          totalEntries={totalEntries}
        />
      </div>

      <Modal
        centered
        scrollable
        show={showBulkModal}
        onHide={() => !bulkDeleting && setShowBulkModal(false)}
        size="md"
      >
        <Modal.Header closeButton>
          <Modal.Title className="fs-5 text-primary">
            Delete Selected Results
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="d-flex flex-column gap-2 px-5 py-3 fs-6">
          Are you sure you want to delete {selectedIds.length} selected result
          {selectedIds.length === 1 ? "" : "s"}?
        </Modal.Body>

        <Modal.Footer>
          <Button
            variant="outline-primary"
            onClick={() => setShowBulkModal(false)}
            disabled={bulkDeleting}
          >
            Cancel
          </Button>

          <Button
            variant="danger"
            onClick={handleBulkDelete}
            disabled={bulkDeleting}
          >
            {bulkDeleting ? "Deleting..." : "Confirm"}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}

export default AdminSubmissionsPage;
