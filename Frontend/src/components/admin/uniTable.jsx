import { Table, Badge, Card, Row, Col } from "react-bootstrap";
import "../../admin.css";
import {
  ViewUni,
  EditUni,
  DeleteUni,
  RestoreUni,
  PermanentDeleteUni,
} from "./UniBtn";

function UniTable({
  universities = [],
  viewMode = "active",
  onRefresh,
  onActionSuccess,
}) {
  const isArchivedView = viewMode === "archived";

  return (
    <>
      <div className="rounded overflow-hidden border border-primary-subtle d-none d-lg-block">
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
                Type
              </th>
              <th className="bg-primary-subtle admin-heading text-center">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {isArchivedView && universities.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center text-muted py-4">
                  No results
                </td>
              </tr>
            ) : (
              universities.map((university) => {
                return (
                  <tr key={university.id}>
                    <td className="text-start ps-4" style={{ width: "40%" }}>
                      {university.name}
                    </td>
                    <td className="text-start">{university.city}</td>
                    <td className="text-start">{university.type}</td>
                    <td className="text-center">
                      <ViewUni university={university} />{" "}
                      {!isArchivedView ? (
                        <>
                          <EditUni
                            university={university}
                            onRefresh={onRefresh}
                            onSuccess={onActionSuccess}
                          />{" "}
                          <DeleteUni
                            university={university}
                            onRefresh={onRefresh}
                            onSuccess={onActionSuccess}
                          />
                        </>
                      ) : (
                        <>
                          <RestoreUni
                            university={university}
                            onRefresh={onRefresh}
                            onSuccess={onActionSuccess}
                          />{" "}
                          <PermanentDeleteUni
                            university={university}
                            onRefresh={onRefresh}
                            onSuccess={onActionSuccess}
                          />
                        </>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </Table>
      </div>

      <div className="d-lg-none d-flex flex-column gap-3">
        {isArchivedView && universities.length === 0 ? (
          <Card className="border">
            <Card.Body className="p-4 text-center text-muted">
              No results
            </Card.Body>
          </Card>
        ) : (
          universities.map((university) => {
            return (
              <Card key={university.id} className="border">
                <Card.Body className="p-3">
                  <div className="d-flex justify-content-between align-items-start text-start">
                    <div>
                      <h6 className="fw-bold text-primary">
                        {university.name}
                      </h6>
                      <span className="fs-7">{university.city}</span>
                    </div>
                  </div>
                  <hr className="my-3 divider-light" />
                  <Row>
                    <Col className="fs-7 fw-semibold text-start">Type</Col>
                    <Col className="text-end">{university.type}</Col>
                  </Row>
                  <hr className="my-3 divider-light" />
                  <div className="d-flex justify-content-end gap-1">
                    <ViewUni university={university} />
                    {!isArchivedView ? (
                      <>
                        <EditUni
                          university={university}
                          onRefresh={onRefresh}
                          onSuccess={onActionSuccess}
                        />
                        <DeleteUni
                          university={university}
                          onRefresh={onRefresh}
                          onSuccess={onActionSuccess}
                        />
                      </>
                    ) : (
                      <>
                        <RestoreUni
                          university={university}
                          onRefresh={onRefresh}
                          onSuccess={onActionSuccess}
                        />
                        <PermanentDeleteUni
                          university={university}
                          onRefresh={onRefresh}
                          onSuccess={onActionSuccess}
                        />
                      </>
                    )}
                  </div>
                </Card.Body>
              </Card>
            );
          })
        )}
      </div>
    </>
  );
}

export default UniTable;
