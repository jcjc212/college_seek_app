import { Toast, ToastContainer } from "react-bootstrap";

function FeedbackToast({
  show,
  onClose,
  message,
  variant = "success",
  title,
  delay = 3000,
}) {
  const defaultTitles = {
    success: "Success",
    danger: "Error",
    warning: "Warning",
    info: "Notice",
  };

  return (
    <ToastContainer
      position="bottom-end"
      className="p-3"
      style={{ zIndex: 1080, position: "fixed" }}
    >
      <Toast show={show} onClose={onClose} delay={delay} autohide bg={variant}>
        <Toast.Header closeButton>
          <strong className="me-auto">
            {title || defaultTitles[variant] || "Notice"}
          </strong>
        </Toast.Header>
        <Toast.Body
          className={
            variant === "warning" || variant === "info"
              ? "text-dark"
              : "text-white"
          }
        >
          {message}
        </Toast.Body>
      </Toast>
    </ToastContainer>
  );
}

export default FeedbackToast;
