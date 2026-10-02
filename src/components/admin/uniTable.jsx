import { Table, Button, Badge } from "react-bootstrap";
import "../../admin.css";
import { ViewUni, EditUni, DeleteUni } from "./UniBtn";
function UniTable({ universities }) {
  return (
    <div className="rounded overflow-hidden border border-primary-subtle">
      <Table className="mb-0">
        <thead>
          <tr>
            <th className="bg-primary-subtle admin-heading text-start ps-4 ">
              University Name
            </th>
            <th className="bg-primary-subtle admin-heading text-start">
              Location
            </th>
            <th className="bg-primary-subtle admin-heading text-start">
              Tuition Fee
            </th>
            <th className="bg-primary-subtle admin-heading text-start">
              Scholarship
            </th>
            <th className="bg-primary-subtle admin-heading text-start">
              Admission
            </th>
            <th className="bg-primary-subtle admin-heading text-center">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {universities.map((university) => (
            <tr key={university.id}>
              <td className="text-start ps-4" style={{ width: "40%" }}>
                {university.name}
              </td>
              <td className="text-start">{university.city}</td>
              <td className="text-start">
                ₱{university.minTuition.toLocaleString()} - ₱
                {university.maxTuition.toLocaleString()}
              </td>
              <td className="text-start">
                <Badge pill className="badge-brand">
                  {university.scholarshipAvailability}
                </Badge>
              </td>
              <td className="text-start">
                <Badge pill className="badge-brand">
                  closed
                </Badge>
              </td>
              <td className="text-center">
                {<ViewUni />} {<EditUni />} {<DeleteUni />}{" "}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}

export default UniTable;
