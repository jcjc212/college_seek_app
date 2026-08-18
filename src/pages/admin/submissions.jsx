import Table from "react-bootstrap/Table";
import Button from 'react-bootstrap/Button';
import SearchBar from '../../components/common/SearchBar';
import SubmissionsTable from '../../components/admin/SubmissionsTable';
import PageTable from '../../components/admin/TablePage';
import "../../admin.css";

function AdminSubmissionsPage() {
  return (

    <div className="container mt-2 p-5">
      <h3 className="d-flex justify-content-start">Submissions List</h3>
      <p className="mb-3 d-flex justify-content-start">List of all the submissions made by the students.</p>
      <SearchBar />
      <SubmissionsTable />
      <PageTable />
    </div>
  );
}

export default AdminSubmissionsPage;