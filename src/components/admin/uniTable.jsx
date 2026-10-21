import { Table, Button, Badge } from "react-bootstrap";
import "../../admin.css";
import { ViewUni, EditUni, DeleteUni } from "./UniBtn";
function UniTable({ universities }) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return (
    <div className="rounded overflow-hidden border border-primary-subtle">
      <Table className="mb-0">
        <thead>
          <tr className="fs-7">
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
          {universities.map((university) => {
            const startDate = new Date(`${university.admissionStart}T00:00:00`);
            const endDate = new Date(`${university.admissionEnd}T00:00:00`);
            const isOpen = today <= endDate && today >= startDate;
            return (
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
                  {university.scholarshipAvailability ? (
                    <Badge pill className="badge-true">
                      Yes
                    </Badge>
                  ) : (
                    <Badge pill className="badge-false">
                      No
                    </Badge>
                  )}
                </td>
                <td className="text-start">
                  {isOpen ? (
                    <Badge pill className="badge-true">
                      open
                    </Badge>
                  ) : (
                    <Badge pill className="badge-false">
                      closed
                    </Badge>
                  )}
                </td>
                <td className="text-center">
                  {<ViewUni university={university} />}{" "}
                  {<EditUni university={university} />}{" "}
                  {<DeleteUni university={university} />}{" "}
                </td>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </div>
  );
}

export default UniTable;
