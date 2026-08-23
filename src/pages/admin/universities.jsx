import {Container} from "react-bootstrap";
import SearchBar from '../../components/common/SearchBar';
import UniversitiesTable from '../../components/admin/UniTable';
import "../../Admin.css";
import TablePage from '../../components/admin/TablePage';
import AddUniversity from '../../components/admin/AddUniversity';
import UniversityFilter from '../../components/common/UniversityFilter';

function AdminUniversitiesPage() {
  return (
    <Container className="py-4 px-5 d-flex gap-4 flex-column">
      <div className = "d-flex justify-content-between">
      <div className = "d-flex gap-1 flex-column">
      <h5 className="d-flex justify-content-start admin-heading m-0">Universities List</h5>
      <p className = "d-flex justify-content-start admin-subheading">List of all the universities in the system.</p>
      </div>
      <AddUniversity/>
      </div>
      <hr className="w-100 my-0 divider" />
      <div className = "d-flex justify-content-between">
      <SearchBar />
      <UniversityFilter />
      </div>
      
      <UniversitiesTable />
      <TablePage />
    </Container>
  );
}

export default AdminUniversitiesPage;
