import {Container} from "react-bootstrap";
import SearchBar from '../../components/common/SearchBar';
import SubmissionsTable from '../../components/admin/SubmissionsTable';
import TablePage from '../../components/admin/TablePage';
import "../../Admin.css";

function AdminSubmissionsPage() {
  return (

    <Container className="mt-2 p-5">
      <div className = "mb-3 d-flex justify-content-between align-items-end">
      <div>
      <h3 className="d-flex justify-content-start">Submissions List</h3>
      <p className="d-flex justify-content-start">List of all the submissions made by the students.</p>
      </div>
      <SearchBar />
      </div>
      <SubmissionsTable />
      <TablePage />
    </Container>
  );
}

export default AdminSubmissionsPage;