import { Container } from "react-bootstrap";
import SearchBar from "../../components/common/SearchBar";
import UniTable from "../../components/admin/uniTable";
import "../../Admin.css";
import TablePage from "../../components/admin/TablePage";
import AddUni from "../../components/admin/AddUni";
import UniversityFilter from "../../components/common/UniversityFilter";
import { useState } from "react";
import { universities } from "../../mockData";

function AdminUniversitiesPage() {
  const [search, setSearch] = useState("");
  const [selectedLocation, setSelectedLocation] = useState([]);
  const [minTuition, setMinTuition] = useState("");
  const [maxTuition, setMaxTuition] = useState("");
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [showOpen, setShowOpen] = useState(false);
  const [showClosed, setShowClosed] = useState(false);
  const today = new Date();
  const todayString = today.toISOString().split("T")[0];

  const filteredUniversities = universities.filter((university) => {
    const matchesSearch = university.name
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesLocation =
      selectedLocation.length > 0
        ? selectedLocation.includes(university.city)
        : true;
    const matchesTuition =
      (minTuition !== ""
        ? university.minTuition >= Number(minTuition)
        : true) &&
      (maxTuition !== "" ? university.maxTuition <= Number(maxTuition) : true);

    const isOpen =
      university.admissionStart <= todayString &&
      university.admissionEnd >= todayString;

    const matchesAdmission =
      (!showOpen && !showClosed) ||
      (showOpen && isOpen) ||
      (showClosed && !isOpen);

    return (
      matchesSearch && matchesLocation && matchesTuition && matchesAdmission
    );
  });

  const startIndex = (currentPage - 1) * entriesPerPage;
  const endIndex = startIndex + entriesPerPage;
  const totalEntries = filteredUniversities.length;

  const displayedUniversities = filteredUniversities.slice(
    startIndex,
    endIndex,
  );

  return (
    <Container className="py-4  px-3 px-md-5 d-flex gap-4 flex-column admin-pages">
      <div className="d-flex justify-content-between">
        <div className="d-flex gap-1 flex-column text-start">
          <h5 className="d-flex justify-content-start admin-heading m-0">
            University List
          </h5>
          <p className="d-flex justify-content-start admin-subheading">
            List of all the universities in the system.
          </p>
        </div>

        <AddUni />
      </div>

      <hr className="w-100 my-0 divider" />

      <div className="d-flex justify-content-between">
        <SearchBar
          search={search}
          setSearch={setSearch}
          placeholder="Search University..."
        />

        <UniversityFilter
          selectedLocation={selectedLocation}
          setSelectedLocation={setSelectedLocation}
          minTuition={minTuition}
          setMinTuition={setMinTuition}
          maxTuition={maxTuition}
          setMaxTuition={setMaxTuition}
          showOpen={showOpen}
          setShowOpen={setShowOpen}
          showClosed={showClosed}
          setShowClosed={setShowClosed}
        />
      </div>

      <UniTable universities={displayedUniversities} />

      <TablePage
        entriesPerPage={entriesPerPage}
        setEntriesPerPage={setEntriesPerPage}
        setCurrentPage={setCurrentPage}
        currentPage={currentPage}
        totalEntries={totalEntries}
      />
    </Container>
  );
}

export default AdminUniversitiesPage;
