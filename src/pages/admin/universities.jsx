import Table from "react-bootstrap/Table";
import Button from 'react-bootstrap/Button';
import "../../admin.css";
function UniversitiesTable() {
  return (
    <div className="container mt-2 p-5">
      <h3 className="mb-3 d-flex justify-content-start">Universities List</h3>
      <div className="rounded overflow-hidden border border-primary-subtle">
      <Table className = "mb-0">
        <thead>
          <tr>
            <th className="bg-primary-subtle">University Name</th>
            <th className="bg-primary-subtle">Location</th>
            <th className="bg-primary-subtle">Tuition Fee</th>
            <th className="bg-primary-subtle">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Polytechnic University of the Philippines</td>
            <td>Santa Rosa, Laguna</td>
            <td>PHP 150,000</td>
            <td><Button variant = "outline-primary">View</Button></td>
          </tr>
          <tr>
            <td>University of Cabuyao</td>
            <td>Cabuyao, Laguna</td>
            <td>PHP 120,000</td>
            <td><Button variant = "outline-primary">View</Button></td>
          </tr>
          <tr>
            <td>University of Perpetual Help</td>
            <td>Calamba, Laguna</td>
            <td>PHP 100,000</td>
            <td><Button variant = "outline-primary">View</Button></td>
          </tr>
        </tbody>
      </Table>
    </div>
    </div>
  );
}

export default UniversitiesTable;
