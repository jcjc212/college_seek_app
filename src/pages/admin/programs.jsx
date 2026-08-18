import Table from "react-bootstrap/Table";
import Button from 'react-bootstrap/Button';
import "../../admin.css";
import SearchBar from '../../components/common/SearchBar';
import ProgTable from '../../components/admin/ProgTable';
import TablePage from '../../components/admin/TablePage';
function AdminProgramsPage() {
  return (
    <div className="container mt-2 p-5">
      <h3 className="mb-3 d-flex justify-content-start">Programs List</h3>
      <p className = " d-flex justify-content-start">List of all the programs in the system.</p>
      <SearchBar />
      <ProgTable />
      <TablePage />
    </div>
  );
}

export default AdminProgramsPage;
