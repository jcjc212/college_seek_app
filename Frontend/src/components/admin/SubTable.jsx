import { Table, Col, Row, Card, Form } from "react-bootstrap";
import "../../admin.css";
import ResultsBtn from "./ResultsBtn";

const formatDate = (isoDate) =>
  new Date(`${isoDate}T00:00:00`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

function SubTable({
  submissions,
  onRefresh,
  onActionSuccess,
  selectedIds = [],
  onToggleSelect,
  onToggleSelectAll,
}) {
  const pageIds = submissions.map((s) => s.result_id);
  const allPageSelected =
    pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));

  return (
    <>
      <div className="rounded overflow-hidden border border-primary-subtle mt-4 d-none d-lg-block">
        <Table className="mb-0 align-middle">
          <thead className="fs-7">
            <tr>
              <th
                className="bg-primary-subtle admin-heading text-center ps-3"
                style={{ width: "44px" }}
              >
                <Form.Check
                  type="checkbox"
                  checked={allPageSelected}
                  onChange={() => onToggleSelectAll?.(pageIds)}
                  aria-label="Select all results on this page"
                />
              </th>
              <th className="bg-primary-subtle admin-heading text-start ps-3">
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
              <tr key={submission.result_id}>
                <td className="text-center ps-3">
                  <Form.Check
                    type="checkbox"
                    checked={selectedIds.includes(submission.result_id)}
                    onChange={() => onToggleSelect?.(submission.result_id)}
                    aria-label={`Select result ${submission.result_id}`}
                  />
                </td>
                <td className="text-start ps-3 fs-7">{submission.result_id}</td>
                <td className="text-center fs-7">
                  {formatDate(submission.date_submitted)}
                </td>
                <td className="text-start fs-7 ps-5">
                  {submission.top_recommendation ?? "No recommendation"}
                </td>
                <td className="text-center">
                  <ResultsBtn
                    resultId={submission.result_id}
                    onRefresh={onRefresh}
                    onActionSuccess={onActionSuccess}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>

      <div className="d-lg-none d-flex flex-column gap-3 mt-3">
        {submissions.map((submission) => (
          <Card key={submission.result_id} className="border">
            <Card.Body className="p-3">
              <Row className="align-items-center">
                <Col xs="auto" className="pe-0">
                  <Form.Check
                    type="checkbox"
                    checked={selectedIds.includes(submission.result_id)}
                    onChange={() => onToggleSelect?.(submission.result_id)}
                    aria-label={`Select result ${submission.result_id}`}
                  />
                </Col>
                <Col>
                  <h6 className="fw-bold text-primary text-start mb-0">
                    {submission.result_id}
                  </h6>
                </Col>
              </Row>
              <hr className="my-3 divider-light" />
              <Row>
                <Col className="fs-7 fw-semibold text-start">Date Created</Col>
                <Col className="text-end">
                  {formatDate(submission.date_submitted)}
                </Col>
              </Row>
              <Row className="mt-3">
                <Col className="fw-semibold fs-7 text-start">
                  Top Recommendation
                </Col>
                <Col className="text-end">
                  {submission.top_recommendation ?? "No recommendation"}
                </Col>
              </Row>
              <hr className="my-3 divider-light" />
              <Row>
                <Col className="text-end">
                  <ResultsBtn
                    resultId={submission.result_id}
                    onRefresh={onRefresh}
                    onActionSuccess={onActionSuccess}
                  />
                </Col>
              </Row>
            </Card.Body>
          </Card>
        ))}
      </div>
    </>
  );
}

export default SubTable;
