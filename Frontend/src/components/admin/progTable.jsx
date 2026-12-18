import { Table, Button, Row, Col, Card } from "react-bootstrap";

import { ViewProg, EditProg } from "./ProgBtn";
import "../../admin.css";

function ProgTable({ programs, onRefresh, onActionSuccess }) {
  return (
    <>
      <div className="rounded overflow-hidden border border-primary-subtle mt-4 d-none d-md-block">
        <Table className="mb-0">
          <thead>
            <tr className="fs-7">
              <th className="bg-primary-subtle admin-heading text-start">
                Program Name
              </th>
              <th className="bg-primary-subtle text-start admin-heading">
                Universities Offering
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
                <td className="text-start">
                  {(program.universities || []).length}
                </td>

                <td className="text-center">
                  <ViewProg program={program} />{" "}
                  <EditProg program={program} onRefresh={onRefresh} />
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>

      <div className="d-md-none d-flex flex-column gap-3">
        {programs.map((program) => (
          <Card key={program.id} className="border">
            <Card.Body className="p-3">
              <h6 className="fw-bold text-primary text-start">
                {program.name}
              </h6>
              <hr className="my-2 divider-light" />
              <Row>
                <Col className="text-start fs-7 fw-semibold">
                  Universities Offering
                </Col>
                <Col className="text-end">
                  {(program.universities || []).length}
                </Col>
              </Row>

              <hr className="my-2 divider-light" />
              <div className="d-flex justify-content-end gap-1">
                <ViewProg program={program} />
                <EditProg
                  program={program}
                  onRefresh={onRefresh}
                  onSuccess={onActionSuccess}
                />
              </div>
            </Card.Body>
          </Card>
        ))}
      </div>
    </>
  );
}

export default ProgTable;
