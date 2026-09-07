
import { Table, Button } from "react-bootstrap";
import "../../admin.css";
import SubResults from './SubResults';
import { submissions } from "../../mockData";

function SubTable({submissions}) {
  return (
      <div className="rounded overflow-hidden border border-primary-subtle mt-4">
        <Table className = "mb-0">
          <thead>
            <tr>
              <th className="bg-primary-subtle admin-heading text-start ps-4">Result ID</th>
              <th className="bg-primary-subtle admin-heading text-center">Date of Submission</th>
              <th className="bg-primary-subtle admin-heading text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {submissions.map((submission)=> (
              <tr key={submission.id}>
                <td className = "text-start ps-4">{submission.id}</td>
                <td className = "text-center">
                  {submission.dateSubmitted}
                </td>
                <td className="text-center">
                  {<SubResults />}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
  );
}

export default SubTable;
