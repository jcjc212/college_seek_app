import Table from "react-bootstrap/Table";
import Button from 'react-bootstrap/Button';
import "../../admin.css";
import ViewUniversity from './UniversityDetails'
function UniversitiesTable() {
  return (
      <div className="rounded overflow-hidden border border-primary-subtle">
      <Table className = "mb-0">
        <thead>
          <tr>
            <th className="bg-primary-subtle admin-heading">University Name</th>
            <th className="bg-primary-subtle admin-heading">Location</th>
            <th className="bg-primary-subtle admin-heading">Tuition Fee</th>
            <th className="bg-primary-subtle admin-heading">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Polytechnic University of the Philippines</td>
            <td>Santa Rosa, Laguna</td>
            <td>PHP 150,000</td>
            <td>{<ViewUniversity />}</td>
          </tr>
          <tr>
            <td>University of Cabuyao</td>
            <td>Cabuyao, Laguna</td>
            <td>PHP 120,000</td>
            <td>{<ViewUniversity />}</td>
          </tr>
          <tr>
            <td>University of Perpetual Help</td>
            <td>Calamba, Laguna</td>
            <td>PHP 100,000</td>
            <td>{<ViewUniversity />}</td>
          </tr>
        </tbody>
      </Table>
    </div>
  );
}

export default UniversitiesTable;
