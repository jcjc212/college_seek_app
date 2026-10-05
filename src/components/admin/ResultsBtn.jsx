import { Link } from "react-router-dom";
import { Button } from "react-bootstrap";
import { submissions } from "../../mockData";

function ResultsBtn() {
  return (
    <Button
      as={Link}
      to={`/admin/results/${submissions.id}`}
      variant="outline-primary"
      className="table-btn d-inline-flex align-items-center justify-content-center"
    >
      <i class="bi bi-eye-fill"></i>
    </Button>
  );
}

export default ResultsBtn;
