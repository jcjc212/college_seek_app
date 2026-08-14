import Table from "react-bootstrap/Table";
import Button from 'react-bootstrap/Button';
import "../../admin.css";
function ProgTable() {
  return (
    <div className="container mt-2 p-5">
      <h3 className="mb-3 d-flex justify-content-start">Programs List</h3>
      <div className="rounded overflow-hidden border border-primary-subtle">
      <Table className = "mb-0">
        <thead>
          <tr>
            <th className="bg-primary-subtle">Program Name</th>
            <th className="bg-primary-subtle">No. of Universities</th>
            <th className="bg-primary-subtle">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>BSBA Marketing</td>
            <td>5</td>
            <td><Button variant = "outline-primary">View</Button></td>
          </tr>
          <tr>
            <td>BS Accountancy</td>
            <td>5</td>
            <td><Button variant = "outline-primary">View</Button></td>
          </tr>
          <tr>
            <td>BS Computer Science</td>
            <td>5</td>
            <td><Button variant = "outline-primary">View</Button></td>
          </tr>
        </tbody>
      </Table>
    </div>
    </div>
  );
}

export default ProgTable;
