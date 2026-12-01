import { Link } from "react-router-dom";
import { Button } from "react-bootstrap";

function ResultsBtn({ resultId }) {
  return (
    <Button
      as={Link}
      to={`/admin/results/${resultId}`}
      variant="outline-primary"
      className="table-btn d-inline-flex align-items-center justify-content-center"
    >
      <i className="bi bi-eye-fill"></i>
    </Button>
  );
}

export default ResultsBtn;
