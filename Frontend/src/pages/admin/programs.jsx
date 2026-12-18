import { Container } from "react-bootstrap";
import "../../admin.css";
import SearchBar from "../../components/common/SearchBar";
import ProgTable from "../../components/admin/progTable";
import TablePage from "../../components/admin/TablePage";
import { useState, useEffect, useCallback } from "react";
import { adminFetch } from "../../utils/api";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import FeedbackToast from "../../components/admin/FeedbackToast";

function AdminProgramsPage() {
  const [search, setSearch] = useState("");
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [toast, setToast] = useState({
    show: false,
    message: "",
    variant: "success",
  });

  const showToast = useCallback((message, variant = "success") => {
    setToast({ show: true, message, variant });
  }, []);

  const loadPrograms = useCallback(
    (silent = false) => {
      if (!silent) {
        setLoading(true);
      }
      setError(null);
      adminFetch("/admin/programs/")
        .then((res) => {
          if (!res.ok) {
            throw new Error(`Request failed (${res.status})`);
          }
          return res.json();
        })
        .then((data) => setPrograms(Array.isArray(data) ? data : []))
        .catch((err) => {
          if (!silent) {
            setError(err);
          } else {
            showToast("Saved, but could not refresh the list.", "warning");
          }
        })
        .finally(() => {
          if (!silent) {
            setLoading(false);
          }
        });
    },
    [showToast],
  );

  const handleActionSuccess = useCallback(
    (message) => {
      loadPrograms(true);
      if (message) {
        showToast(message, "success");
      }
    },
    [loadPrograms, showToast],
  );

  useEffect(() => {
    loadPrograms();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, entriesPerPage]);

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
        <Container className="py-4 px-3 px-md-5 d-flex gap-4 flex-column">
          <LoadingSpinner message="Loading programs..." fullScreen={true} />;
        </Container>
        {toastElement}
      </>
    );
  }

  if (error) {
    return (
      <>
        <Container className="py-4 px-3 px-md-5 d-flex gap-4 flex-column">
          <p className="text-center text-danger my-5">Error: {error.message}</p>
        </Container>
        {toastElement}
      </>
    );
  }

  const filteredPrograms = programs.filter((program) =>
    program.name.toLowerCase().includes(search.toLowerCase()),
  );

  const startIndex = (currentPage - 1) * entriesPerPage;
  const endIndex = startIndex + entriesPerPage;
  const totalEntries = filteredPrograms.length;

  const displayedPrograms = filteredPrograms.slice(startIndex, endIndex);

  return (
    <>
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
          <div style={{ width: "100%", maxWidth: "200px" }}>
            <SearchBar
              search={search}
              setSearch={setSearch}
              placeholder="Search..."
            />
          </div>
          <ProgTable
            programs={displayedPrograms}
            onRefresh={loadPrograms}
            onActionSuccess={handleActionSuccess}
          />
          <TablePage
            entriesPerPage={entriesPerPage}
            setEntriesPerPage={setEntriesPerPage}
            setCurrentPage={setCurrentPage}
            currentPage={currentPage}
            totalEntries={totalEntries}
          />
        </div>
      </Container>
      {toastElement}
    </>
  );
}

export default AdminProgramsPage;
