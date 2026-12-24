import { Container, Button } from "react-bootstrap";
import SearchBar from "../../components/common/SearchBar";
import StudentFilter from "../../components/admin/StudentFilter";
import StudentTable from "../../components/admin/StudentTable";
import TablePage from "../../components/admin/TablePage";
import "../../admin.css";
import { useState, useEffect, useCallback, useRef } from "react";
import { adminFetch } from "../../utils/api";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import FeedbackToast from "../../components/admin/FeedbackToast";

const getCurrentSchoolYear = (date = new Date()) => {
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  return month >= 6 ? `${year}-${year + 1}` : `${year - 1}-${year}`;
};

function AdminStudentsPage() {
  const [students, setStudents] = useState([]);
  const [totalEntries, setTotalEntries] = useState(0);
  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedStrands, setSelectedStrands] = useState([]);
  const [schoolYear, setSchoolYear] = useState(getCurrentSchoolYear());
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [viewMode, setViewMode] = useState("active"); // "active" | "alumni" | "archived"
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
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
  }, [
    debouncedSearch,
    selectedStrands,
    schoolYear,
    startDate,
    endDate,
    entriesPerPage,
    viewMode,
  ]);

  const fetchStudents = useCallback(
    (silent = false) => {
      if (!silent && !hasLoadedRef.current) {
        setLoading(true);
      } else {
        setTableLoading(true);
      }
      setError(null);

      const statusParam =
        viewMode === "alumni"
          ? "alumni"
          : viewMode === "archived"
            ? "archived"
            : "student";

      const params = new URLSearchParams({
        page: String(currentPage),
        page_size: String(entriesPerPage),
        status: statusParam,
      });
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (selectedStrands.length > 0) {
        params.set("strand", selectedStrands.join(","));
      }
      if ((viewMode === "alumni" || viewMode === "archived") && schoolYear) {
        params.set("school_year", schoolYear);
      }
      if (startDate) params.set("start_date", startDate);
      if (endDate) params.set("end_date", endDate);

      adminFetch(`/admin/students/?${params.toString()}`)
        .then((res) => {
          if (!res.ok) {
            throw new Error(`Request failed (${res.status})`);
          }
          return res.json();
        })
        .then((data) => {
          setStudents(Array.isArray(data.results) ? data.results : []);
          setTotalEntries(Number(data.count) || 0);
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
    [
      currentPage,
      entriesPerPage,
      viewMode,
      selectedStrands,
      schoolYear,
      debouncedSearch,
      startDate,
      endDate,
    ],
  );

  const handleActionSuccess = useCallback(
    (message) => {
      fetchStudents(true);
      if (message) {
        showToast(message, "success");
      }
    },
    [fetchStudents, showToast],
  );

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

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
          <LoadingSpinner message="Loading students..." fullScreen={true} />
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

  const subheading =
    viewMode === "alumni"
      ? "Graduated students and follow-up records."
      : viewMode === "archived"
        ? "Archived or dropped-out student records."
        : "List of active students and their assessment results.";

  return (
    <>
      <Container className="py-4 px-3 px-md-5 d-flex gap-4 flex-column admin-pages">
        <div className="d-flex justify-content-between">
          <div className="d-flex gap-1 flex-column text-start">
            <h5 className="d-flex justify-content-start admin-heading m-0">
              Students
            </h5>
            <p className="d-flex justify-content-start admin-subheading">
              {subheading}
            </p>
          </div>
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

            <div className="d-flex flex-wrap align-items-center gap-2">
              <div
                className="btn-group"
                role="group"
                aria-label="Student lifecycle filter"
              >
                <Button
                  size="sm"
                  variant={
                    viewMode === "active" ? "primary" : "outline-primary"
                  }
                  onClick={() => setViewMode("active")}
                >
                  Active
                </Button>
                <Button
                  size="sm"
                  variant={
                    viewMode === "alumni" ? "primary" : "outline-primary"
                  }
                  onClick={() => setViewMode("alumni")}
                >
                  Graduated
                </Button>
                <Button
                  size="sm"
                  variant={
                    viewMode === "archived" ? "primary" : "outline-primary"
                  }
                  onClick={() => setViewMode("archived")}
                >
                  Archived
                </Button>
              </div>

              <StudentFilter
                viewMode={viewMode}
                selectedStrands={selectedStrands}
                setSelectedStrands={setSelectedStrands}
                schoolYear={schoolYear}
                setSchoolYear={setSchoolYear}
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
            <StudentTable
              students={students}
              viewMode={viewMode}
              onRefresh={() => fetchStudents(true)}
              onActionSuccess={handleActionSuccess}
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
      </Container>
      {toastElement}
    </>
  );
}

export default AdminStudentsPage;
