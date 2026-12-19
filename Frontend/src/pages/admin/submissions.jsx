import { Container, Button, Modal } from "react-bootstrap";
import SearchBar from "../../components/common/SearchBar";
import ResultFilter from "../../components/admin/ResultFilter";
import SubTable from "../../components/admin/SubTable";
import TablePage from "../../components/admin/TablePage";
import "../../admin.css";
import { useState, useEffect, useCallback, useRef } from "react";
import { adminFetch } from "../../utils/api";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import FeedbackToast from "../../components/admin/FeedbackToast";

function AdminSubmissionsPage() {
  const [submissions, setSubmissions] = useState([]);
  const [totalEntries, setTotalEntries] = useState(0);
  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState([]);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const hasLoadedRef = useRef(false);

  const [toast, setToast] = useState({
    show: false,
    message: "",
    variant: "success",
  });

  const showToast = useCallback((message, variant = "success") => {
    setToast({ show: true, message, variant });
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setCurrentPage(1);
    setSelectedIds([]);
  }, [debouncedSearch, startDate, endDate, entriesPerPage]);

  useEffect(() => {
    setSelectedIds([]);
  }, [currentPage]);

  const fetchSubmissions = useCallback(
    (silent = false) => {
      if (!silent && !hasLoadedRef.current) {
        setLoading(true);
      } else {
        setTableLoading(true);
      }
      setError(null);

      const params = new URLSearchParams({
        page: String(currentPage),
        page_size: String(entriesPerPage),
      });
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (startDate) params.set("start_date", startDate);
      if (endDate) params.set("end_date", endDate);

      adminFetch(`/admin/submissions/?${params.toString()}`)
        .then((res) => {
          if (!res.ok) {
            throw new Error(`Request failed (${res.status})`);
          }
          return res.json();
        })
        .then((data) => {
          setSubmissions(Array.isArray(data.results) ? data.results : []);
          setTotalEntries(Number(data.count) || 0);
          setSelectedIds([]);
        })
        .catch((err) => {
          if (!silent && !hasLoadedRef.current) {
            setError(err);
          }
        })
        .finally(() => {
          hasLoadedRef.current = true;
          setLoading(false);
          setTableLoading(false);
        });
    },
    [currentPage, entriesPerPage, debouncedSearch, startDate, endDate],
  );

  const handleActionSuccess = useCallback(
    (message) => {
      fetchSubmissions(true);
      if (message) {
        showToast(message, "success");
      }
    },
    [fetchSubmissions, showToast],
  );

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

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
    const count = selectedIds.length;
    setBulkDeleting(true);
    try {
      const res = await adminFetch("/admin/submissions/bulk-delete/", {
        method: "POST",
        body: JSON.stringify({ result_ids: selectedIds }),
      });
      if (res.ok) {
        setShowBulkModal(false);
        handleActionSuccess(
          `${count} result${count === 1 ? "" : "s"} deleted successfully.`,
        );
      } else {
        showToast("Failed to delete selected results.", "danger");
      }
    } catch (err) {
      console.error("Failed to bulk delete results:", err);
      showToast("Failed to delete selected results.", "danger");
    } finally {
      setBulkDeleting(false);
    }
  };

  const toastElement = (
    <FeedbackToast
      show={toast.show}
      variant={toast.variant}
      message={toast.message}
      onClose={() => setToast((prev) => ({ ...prev, show: false }))}
    />
  );

  if (loading) {
    return (
      <>
        <Container className="py-4 px-3 px-md-5 d-flex gap-4 flex-column admin-pages">
          <LoadingSpinner message="Loading results..." fullScreen={true} />
        </Container>
        {toastElement}
      </>
    );
  }

  if (error) {
    return (
      <>
        <Container className="py-4 px-3 px-md-5 d-flex gap-4 flex-column admin-pages">
          <p className="text-center text-danger my-5">Error: {error.message}</p>
        </Container>
        {toastElement}
      </>
    );
  }

  return (
    <>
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
          <div
            style={{
              opacity: tableLoading ? 0.6 : 1,
              transition: "opacity 0.15s",
            }}
          >
            <SubTable
              submissions={submissions}
              onRefresh={() => fetchSubmissions(true)}
              onActionSuccess={handleActionSuccess}
              selectedIds={selectedIds}
              onToggleSelect={handleToggleSelect}
              onToggleSelectAll={handleToggleSelectAll}
            />
          </div>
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
          <Modal.Header closeButton={!bulkDeleting}>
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
      {toastElement}
    </>
  );
}

export default AdminSubmissionsPage;
