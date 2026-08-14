import Table from "react-bootstrap/Table";
import Button from 'react-bootstrap/Button';
import "../../admin.css";
function SubmissionsTable() {
  return (
    <div className="container mt-2 p-5">
      <h3 className="mb-3 d-flex justify-content-start">Submissions List</h3>
      <div className="rounded overflow-hidden border border-primary-subtle">
        <Table className = "mb-0">
          <thead>
            <tr>
              <th className="bg-primary-subtle">Result ID</th>
              <th className="bg-primary-subtle">Date of Submission</th>
              <th className="bg-primary-subtle">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>RS-0616-001</td>
              <td>2026 - 06 - 16</td>
              <td><Button variant = "outline-primary">See Results</Button></td>
            </tr>
            <tr>
              <td>RS-0616-002</td>
              <td>2026 - 06 - 16</td>
              <td><Button variant = "outline-primary">See Results</Button></td>
            </tr>
            <tr>
              <td>RS-0616-003</td>
              <td>2026 - 06 - 16</td>
              <td><Button variant = "outline-primary">See Results</Button></td>
            </tr>
          </tbody>
        </Table>
      </div>
    </div>
  );
}

export default SubmissionsTable;
