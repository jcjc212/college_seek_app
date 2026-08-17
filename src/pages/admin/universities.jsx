import Table from "react-bootstrap/Table";
import Button from 'react-bootstrap/Button';
import SearchBar from '../../components/searchBar';
import UniversitiesTable from '../../components/admin/uniTable';
import "../../admin.css";
function UniversitiesPage() {
  return (
    <div className="container mt-2 p-5">
      <h3 className="d-flex justify-content-start">Universities List</h3>
      <p className = "mb-3 d-flex justify-content-start">List of all the universities in the system.</p>
      <SearchBar/>
      <UniversitiesTable />
    </div>
  );
}

export default UniversitiesPage;
