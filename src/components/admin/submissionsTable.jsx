import Table from "react-bootstrap/Table";
import Button from 'react-bootstrap/Button';
import "../../admin.css";
import SubmissionResults from './SubmissionResults'

function SubmissionsTable() {
  return (
      <div className="rounded overflow-hidden border border-primary-subtle mt-4">
        <Table className = "mb-0">
          <thead>
            <tr>
              <th className="bg-primary-subtle admin-heading">Result ID</th>
              <th className="bg-primary-subtle admin-heading">Date of Submission</th>
              <th className="bg-primary-subtle admin-heading">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>RS-0616-001</td>
              <td>2026 - 06 - 16</td>
              <td>{<SubmissionResults />}</td>
            </tr>
            <tr>
              <td>RS-0616-002</td>
              <td>2026 - 06 - 16</td>
              <td>{<SubmissionResults />}</td>
            </tr>
            <tr>
              <td>RS-0616-003</td>
              <td>2026 - 06 - 16</td>
              <td>{<SubmissionResults />}</td>
            </tr>
          </tbody>
        </Table>
      </div>
  );
}

export default SubmissionsTable;
