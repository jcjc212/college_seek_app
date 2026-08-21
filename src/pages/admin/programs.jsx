import {Container} from "react-bootstrap";
import "../../admin.css";
import SearchBar from '../../components/common/SearchBar';
import ProgTable from '../../components/admin/ProgTable';
import TablePage from '../../components/admin/TablePage';

function AdminProgramsPage() {
  return (
    <Container className = "mt-2 p-5">
      <div className = "mb-3 d-flex justify-content-between align-items-end">
      <div>
      <h3 className="mb-3 d-flex justify-content-start">Programs List</h3>
      <p className = " d-flex justify-content-start">List of all the programs in the system.</p>
      </div>
      <SearchBar />
       </div>
      <ProgTable />
      <TablePage />
     
    </Container>
  );
}

export default AdminProgramsPage;
