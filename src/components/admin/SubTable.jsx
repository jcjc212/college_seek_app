import { Table, Button } from "react-bootstrap";
import "../../admin.css";
import SubResults from "./SubResults";
import ResultsBtn from "./ResultsBtn";
import { submissions, programs } from "../../mockData";

function SubTable({ submissions }) {
  return (
    <div className="rounded overflow-hidden border border-primary-subtle mt-4">
      <Table className="mb-0">
        <thead className="fs-7">
          <tr>
            <th className="bg-primary-subtle admin-heading text-start ps-4">
              Result ID
            </th>
            <th className="bg-primary-subtle admin-heading text-center">
              Date Created
            </th>
            <th className="bg-primary-subtle admin-heading text-start ps-5">
              Top Recommendation
            </th>
            <th className="bg-primary-subtle admin-heading text-center">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {submissions.map((submission) => (
            <tr key={submission.id}>
              <td className="text-start ps-4 fs-7">{submission.id}</td>
              <td className="text-center fs-7">
                {new Date(
                  `${submission.dateSubmitted}T00:00:00`,
                ).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </td>
              <td className="text-start fs-7 ps-5">
                {
                  programs.find(
                    (program) =>
                      program.id === submission.recommendedProgramIds[0],
                  )?.name
                }
              </td>
              <td className="text-center">{<ResultsBtn />}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}

export default SubTable;
