function DeleteResult({ resultId, onRefresh, onActionSuccess }) {
  const [show, setShow] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleShow = () => setShow(true);
  const handleClose = () => {
    if (!deleting) setShow(false);
  };

  const handleDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      const response = await adminFetch(`/admin/submissions/${resultId}/`, {
        method: "DELETE",
      });
      if (!response.ok) return;

      setShow(false);
      if (onActionSuccess) {
        onActionSuccess("Result deleted successfully.");
      } else {
        onRefresh?.();
      }
    } catch (error) {
      console.error("Failed to delete result:", error);
    } finally {
      setDeleting(false);
    }
  };
  // ...modal stays the same
}

function ResultsBtn({ resultId, onRefresh, onActionSuccess }) {
  return (
    <div className="d-inline-flex gap-1 align-items-center">
      <Button
        as={Link}
        to={`/admin/results/${resultId}`}
        variant="outline-primary"
        className="table-btn d-inline-flex align-items-center justify-content-center"
      >
        <i className="bi bi-eye-fill"></i>
      </Button>
      <DeleteResult
        resultId={resultId}
        onRefresh={onRefresh}
        onActionSuccess={onActionSuccess}
      />
    </div>
  );
}

export { DeleteResult };
export default ResultsBtn;
