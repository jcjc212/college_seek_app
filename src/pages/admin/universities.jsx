import {Container} from "react-bootstrap";
import SearchBar from '../../components/common/SearchBar';
import UniversitiesTable from '../../components/admin/UniTable';
import "../../Admin.css";
import TablePage from '../../components/admin/TablePage';
import AddUniversity from '../../components/admin/AddUniversity';
import AdminFilter from '../../components/admin/AdminFilter';

function AdminUniversitiesPage() {
  return (
    <Container className="mt-2 p-5">
      <div className = "mb-3 d-flex justify-content-between align-items-end">
      <div>
      <h3 className="d-flex justify-content-start">Universities List</h3>
      <p className = "d-flex justify-content-start">List of all the universities in the system.</p>
      </div>
      <div className = "d-flex gap-2">
      <AddUniversity/>
      <AdminFilter />
      <SearchBar/>
      </div>
      </div>
      <UniversitiesTable />
      <TablePage />
    </Container>
  );
}

export default AdminUniversitiesPage;
