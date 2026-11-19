import { Table, Button, Col, Row, Card } from "react-bootstrap";
import "../../admin.css";
import SubResults from "./SubResults";
import ResultsBtn from "./ResultsBtn";
import { submissions, programs } from "../../mockData";

function SubTable({ submissions }) {
  return (
    <>
      <div className="rounded overflow-hidden border border-primary-subtle mt-4 d-none d-md-block">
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
      <div className="d-md-none d-flex flex-column gap-3">
        {submissions.map((submission) => {
          const program = programs.find(
            (program) => program.id === submission.recommendedProgramIds[0],
          );
          return (
            <Card key={submission.id} className="border">
              <Card.Body className="p-3">
                <Row>
                  <Col>
                    <h6 className="fw-bold text-primary text-start">
                      {submission.id}
                    </h6>
                  </Col>
                </Row>
                <hr className="my-3 divider-light" />
                <Row>
                  <Col className="fs-7 fw-semibold text-start">
                    Date Created
                  </Col>
                  <Col className="text-end">
                    {new Date(
                      `${submission.dateSubmitted}T00:00:00`,
                    ).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </Col>
                </Row>
                <Row className="mt-3">
                  <Col className="fw-semibold fs-7 text-start">
                    Top Recommendation
                  </Col>
                  <Col className="text-end">
                    {program?.name ?? "No recommendation"}
                  </Col>
                </Row>
                <hr className="my-3 divider-light" />
                <Row>
                  <Col className="text-end">
                    <ResultsBtn />
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          );
        })}
      </div>
    </>
  );
}

export default SubTable;
