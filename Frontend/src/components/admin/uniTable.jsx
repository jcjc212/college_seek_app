import { Table, Badge, Card, Row, Col } from "react-bootstrap";
import "../../admin.css";
import { ViewUni, EditUni, DeleteUni } from "./UniBtn";

function UniTable({ universities = [], onRefresh }) {
  return (
    <>
      <div className="rounded overflow-hidden border border-primary-subtle d-none d-md-block">
        <Table className="mb-0">
          <thead>
            <tr className="fs-7">
              <th className="bg-primary-subtle admin-heading text-start ps-4">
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
              <th className="bg-primary-subtle admin-heading text-center">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {universities.map((university) => {
              return (
                <tr key={university.id}>
                  <td className="text-start ps-4" style={{ width: "40%" }}>
                    {university.name}
                  </td>
                  <td className="text-start">{university.city}</td>
                  <td className="text-start">
                    ₱{(university.min_tuition ?? 0).toLocaleString()} - ₱
                    {(university.max_tuition ?? 0).toLocaleString()}
                  </td>
                  <td className="text-start">
                    {university.scholarship_available ? (
                      <Badge pill className="badge-true">
                        Yes
                      </Badge>
                    ) : (
                      <Badge pill className="badge-false">
                        No
                      </Badge>
                    )}
                  </td>
                  <td className="text-center">
                    <ViewUni university={university} />{" "}
                    <EditUni university={university} onRefresh={onRefresh} />{" "}
                    <DeleteUni university={university} onRefresh={onRefresh} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </div>

      <div className="d-md-none d-flex flex-column gap-3">
        {universities.map((university) => {
          return (
            <Card key={university.id} className="border">
              <Card.Body className="p-3">
                <div className="d-flex justify-content-between align-items-start text-start">
                  <div>
                    <h6 className="fw-bold text-primary">{university.name}</h6>
                    <span className="fs-7">{university.city}</span>
                  </div>
                </div>
                <hr className="my-3 divider-light" />
                <Row>
                  <Col className="fs-7 fw-semibold text-start">Tuition Fee</Col>
                  <Col className="text-end">
                    ₱{(university.min_tuition ?? 0).toLocaleString()} - ₱
                    {(university.max_tuition ?? 0).toLocaleString()}
                  </Col>
                </Row>
                <Row className="mt-3">
                  <Col className="fs-7 fw-semibold text-start">Scholarship</Col>
                  <Col className="text-end">
                    <Badge
                      pill
                      className={
                        university.scholarship_available
                          ? "badge-true align-self-center"
                          : "badge-false align-self-center"
                      }
                    >
                      {university.scholarship_available
                        ? "Available"
                        : "Unavailable"}
                    </Badge>
                  </Col>
                </Row>
                <hr className="my-3 divider-light" />
                <div className="d-flex justify-content-end gap-1">
                  <ViewUni university={university} />
                  <EditUni university={university} onRefresh={onRefresh} />
                  <DeleteUni university={university} onRefresh={onRefresh} />
                </div>
              </Card.Body>
            </Card>
          );
        })}
      </div>
    </>
  );
}

export default UniTable;
