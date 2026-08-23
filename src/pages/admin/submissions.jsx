import {Container} from "react-bootstrap";
import SearchBar from '../../components/common/SearchBar';
import SubmissionsTable from '../../components/admin/SubmissionsTable';
import TablePage from '../../components/admin/TablePage';
import "../../Admin.css";

function AdminSubmissionsPage() {
  return (

    <Container className="py-4 px-5 d-flex gap-4 flex-column">
      <div className = "d-flex gap-1 flex-column">
      <h5 className="d-flex justify-content-start admin-heading m-0">Submissions List</h5>
      <p className="d-flex justify-content-start admin-subheading">List of all the submissions made by the students.</p>
      </div>
      <hr className="w-100 my-0 divider" />
      <div className = "d-flex flex-column gap-2">
      <SearchBar />
      <SubmissionsTable />
      <TablePage />
      </div>
    </Container>
  );
}

export default AdminSubmissionsPage;