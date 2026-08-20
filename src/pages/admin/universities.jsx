import {Container} from "react-bootstrap";
import SearchBar from '../../components/common/SearchBar';
import UniversitiesTable from '../../components/admin/UniTable';
import "../../admin.css";
import TablePage from '../../components/admin/TablePage'

function AdminUniversitiesPage() {
  return (
    <Container className="mt-2 p-5">
      <div className = "mb-3 d-flex justify-content-between align-items-end">
      <div>
      <h3 className="d-flex justify-content-start">Universities List</h3>
      <p className = "d-flex justify-content-start">List of all the universities in the system.</p>
      </div>
      <SearchBar/>
      </div>
      <UniversitiesTable />
      <TablePage />
    </Container>
  );
}

export default AdminUniversitiesPage;
