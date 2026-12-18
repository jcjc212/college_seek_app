import { Container, Button } from "react-bootstrap";
import SearchBar from "../../components/common/SearchBar";
import UniTable from "../../components/admin/uniTable";
import "../../admin.css";
import TablePage from "../../components/admin/TablePage";
import AddUni from "../../components/admin/AddUni";
import UniversityFilter from "../../components/common/UniversityFilter";
import { useState, useEffect, useCallback } from "react";
import { adminFetch } from "../../utils/api";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import FeedbackToast from "../../components/admin/FeedbackToast";
import { RestoreUni } from "../../components/admin/UniBtn";

function AdminUniversitiesPage() {
  const [search, setSearch] = useState("");
  const [selectedLocation, setSelectedLocation] = useState([]);
  const [selectedType, setSelectedType] = useState([]);
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [universities, setUniversities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState("active");

  const [toast, setToast] = useState({
    show: false,
    message: "",
    variant: "success",
  });

  const showToast = useCallback((message, variant = "success") => {
    setToast({ show: true, message, variant });
  }, []);

  const loadUniversities = useCallback(
    (silent = false) => {
      if (!silent) {
        setLoading(true);
      }
      setError(null);
      const query = viewMode === "archived" ? "?archived=true" : "";
      adminFetch(`/admin/universities/${query}`)
        .then((response) => {
          if (!response.ok) {
            throw new Error(`Request failed (${response.status})`);
          }
          return response.json();
        })
        .then((data) => {
          setUniversities(Array.isArray(data) ? data : []);
        })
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
    [viewMode, showToast],
  );

  const handleActionSuccess = useCallback(
    (message) => {
      loadUniversities(true);
      if (message) {
        showToast(message, "success");
      }
    },
    [loadUniversities, showToast],
  );

  useEffect(() => {
    loadUniversities();
  }, [loadUniversities]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedLocation, selectedType, entriesPerPage, viewMode]);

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
          <LoadingSpinner message="Loading universities..." fullScreen={true} />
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

  const filteredUniversities = universities.filter((university) => {
    const matchesSearch = university.name
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesLocation =
      selectedLocation.length > 0
        ? selectedLocation.includes(university.city)
        : true;
    const matchesType =
      selectedType.length > 0 ? selectedType.includes(university.type) : true;

    return matchesSearch && matchesLocation && matchesType;
  });

  const startIndex = (currentPage - 1) * entriesPerPage;
  const endIndex = startIndex + entriesPerPage;
  const totalEntries = filteredUniversities.length;

  const displayedUniversities = filteredUniversities.slice(
    startIndex,
    endIndex,
  );

  return (
    <>
      <Container className="py-4 px-3 px-md-5 d-flex gap-4 flex-column admin-pages">
        <div className="d-flex justify-content-between">
          <div className="d-flex gap-1 flex-column text-start">
            <h5 className="d-flex justify-content-start admin-heading m-0">
              University List
            </h5>
            <p className="d-flex justify-content-start admin-subheading">
              List of all the universities in the system.
            </p>
          </div>

          {viewMode === "active" && (
            <AddUni
              onRefresh={() => loadUniversities(true)}
              onSuccess={() =>
                handleActionSuccess("University added successfully.")
              }
            />
          )}
        </div>

        <hr className="w-100 my-0 divider" />

        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div style={{ width: "100%", maxWidth: "200px" }}>
            <SearchBar
              search={search}
              setSearch={setSearch}
              placeholder="Search..."
            />
          </div>

          <div className="d-flex align-items-center gap-2">
            <div
              className="btn-group"
              role="group"
              aria-label="University status filter"
            >
              <Button
                size="sm"
                variant={viewMode === "active" ? "primary" : "outline-primary"}
                onClick={() => setViewMode("active")}
              >
                Active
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

            <UniversityFilter
              selectedLocation={selectedLocation}
              setSelectedLocation={setSelectedLocation}
              selectedType={selectedType}
              setSelectedType={setSelectedType}
            />
          </div>
        </div>

        <UniTable
          universities={displayedUniversities}
          viewMode={viewMode}
          onRefresh={() => loadUniversities(true)}
          onActionSuccess={handleActionSuccess}
        />

        <TablePage
          entriesPerPage={entriesPerPage}
          setEntriesPerPage={setEntriesPerPage}
          setCurrentPage={setCurrentPage}
          currentPage={currentPage}
          totalEntries={totalEntries}
        />
      </Container>
      {toastElement}
    </>
  );
}

export default AdminUniversitiesPage;
