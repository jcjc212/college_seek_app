import { useEffect } from "react";
import { Spinner } from "react-bootstrap";

let activeSpinners = 0;

function useHideFooterWhileMounted() {
  useEffect(() => {
    activeSpinners += 1;
    document.body.classList.add("is-loading");

    return () => {
      activeSpinners -= 1;
      if (activeSpinners === 0) {
        document.body.classList.remove("is-loading");
      }
    };
  }, []);
}

function LoadingSpinner({ message = "Loading...", fullScreen = true }) {
  useHideFooterWhileMounted();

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
