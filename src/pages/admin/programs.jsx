import {Container} from "react-bootstrap";
import "../../Admin.css";
import SearchBar from '../../components/common/SearchBar';
import ProgTable from '../../components/admin/ProgTable';
import TablePage from '../../components/admin/TablePage';

function AdminProgramsPage() {
  return (
    <Container className="py-4 px-5 d-flex gap-4 flex-column">
      <div className = "d-flex gap-1 flex-column">
      <h5 className="d-flex justify-content-start admin-heading m-0">Programs List</h5>
      <p className="d-flex justify-content-start admin-subheading">List of all the programs in the system.</p>
      </div>
      <hr className="w-100 my-0 divider" />
      <div className = "d-flex flex-column gap-2">
      <SearchBar />
      <ProgTable />
      <TablePage />
      </div>
    </Container>
  );
}

export default AdminProgramsPage;
