import Table from "react-bootstrap/Table";
import Button from 'react-bootstrap/Button';
import ViewProgram from './ProgramDetails';
import "../../Admin.css";
function ProgTable() {
  return (
      <div className="rounded overflow-hidden border border-primary-subtle mt-4">
      <Table className = "mb-0">
        <thead>
          <tr>
            <th className="bg-primary-subtle admin-heading">Program Name</th>
            <th className="bg-primary-subtle admin-heading">No. of Universities</th>
            <th className="bg-primary-subtle admin-heading">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>BSBA Marketing</td>
            <td>5</td>
            <td>{<ViewProgram />}</td>
          </tr>
          <tr>
            <td>BS Accountancy</td>
            <td>5</td>
            <td>{<ViewProgram />}</td>
          </tr>
          <tr>
            <td>BS Computer Science</td>
            <td>5</td>
            <td>{<ViewProgram />}</td>
          </tr>
        </tbody>
      </Table>
    </div>
  );
}

export default ProgTable;
