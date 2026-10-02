import { Table, Button } from "react-bootstrap";
import { programs } from "../../mockData";
import { ViewProg, EditProg } from "./ProgBtn";
import "../../Admin.css";
function ProgTable({ programs }) {
  return (
    <div className="rounded overflow-hidden border border-primary-subtle mt-4">
      <Table className="mb-0">
        <thead>
          <tr>
            <th className="bg-primary-subtle admin-heading text-start">
              Program Name
            </th>
            <th className="bg-primary-subtle text-start admin-heading">
              Universities Offering
            </th>
            <th className="bg-primary-subtle text-start admin-heading">
              No. of Times Recommended
            </th>
            <th className="bg-primary-subtle text-center admin-heading">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {programs.map((program) => (
            <tr key={program.id}>
              <td className="text-start ps-4">{program.name}</td>
              <td className="text-start">{program.universityIds.length}</td>
              <td className="text-start ps-4">{program.recommendationCount}</td>
              <td className="text-center">
                {<ViewProg />} {<EditProg />}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}

export default ProgTable;
