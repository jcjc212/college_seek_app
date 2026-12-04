import { Spinner } from "react-bootstrap";

function LoadingSpinner({ message = "Loading...", fullScreen = true }) {
  return (
    <div
      className={`d-flex flex-column justify-content-center align-items-center  ${
        fullScreen ? "min-vh-100" : "py-5"
      }`}
    >
      <Spinner
        animation="border"
        role="status"
        variant="primary"
        style={{ width: "2.5rem", height: "2.5rem" }}
      />
      {message && <span className="mt-2 small text-muted">{message}</span>}
    </div>
  );
}

export default LoadingSpinner;
