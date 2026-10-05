import { Table, Button } from "react-bootstrap";
import "../../admin.css";
import SubResults from "./SubResults";
import ResultsBtn from "./ResultsBtn";
import { submissions } from "../../mockData";

function SubTable({ submissions }) {
  return (
    <div className="rounded overflow-hidden border border-primary-subtle mt-4">
      <Table className="mb-0">
        <thead>
          <tr>
            <th className="bg-primary-subtle admin-heading text-start ps-4 fs-7">
              Result ID
            </th>
            <th className="bg-primary-subtle admin-heading text-center fs-7">
              Date Created
            </th>
            <th className="bg-primary-subtle admin-heading text-center fs-7">
              Top Recommendation
            </th>
            <th className="bg-primary-subtle admin-heading text-center fs-7">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {submissions.map((submission) => (
            <tr key={submission.id}>
              <td className="text-start ps-4 fs-7">{submission.id}</td>
              <td className="text-center fs-7">{submission.dateSubmitted}</td>
              <td className="text-center fs-7">BS Information Technology</td>
              <td className="text-center">{<ResultsBtn />}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}

export default SubTable;
