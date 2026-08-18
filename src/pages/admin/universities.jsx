import Table from "react-bootstrap/Table";
import Button from 'react-bootstrap/Button';
import SearchBar from '../../components/common/SearchBar';
import UniversitiesTable from '../../components/admin/UniTable';
import "../../admin.css";
import TablePage from '../../components/admin/TablePage'
function AdminUniversitiesPage() {
  return (
    <div className="container mt-2 p-5">
      <h3 className="d-flex justify-content-start">Universities List</h3>
      <p className = "mb-3 d-flex justify-content-start">List of all the universities in the system.</p>
      <SearchBar/>
      <UniversitiesTable />
      <TablePage />
    </div>
  );
}

export default AdminUniversitiesPage;
