import { useState } from "react";
import { Container, Form, Button, Alert, Card, Spinner } from "react-bootstrap";
import { adminFetch } from "../../utils/api";

function AdminModelPage() {
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleFileChange = (event) => {
    const selected = event.target.files?.[0] || null;
    setFile(selected);
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!file) {
      setError("Please select a CSV file first.");
      return;
    }

    setSubmitting(true);
    setError("");
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await adminFetch("/admin/model/retrain/", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to retrain model.");
      }

      setResult(data);
    } catch (err) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container className="py-4 px-md-5 px-3 d-flex gap-4 flex-column admin-pages bg-light">
      <div className="d-flex flex-column gap-1">
        <h5 className="d-flex justify-content-start admin-heading m-0">
          Model Training
        </h5>
        <p className="d-flex justify-content-start text-start admin-subheading">
          Upload a new CSV dataset to retrain the Naive Bayes recommendation
          model.
        </p>
      </div>
      <hr className="w-100 my-0 divider" />

      <Card className="border-0 shadow-sm p-3 text-start">
        <Card.Body>
          <Form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
            <Form.Group controlId="csvDatasetUpload">
              <Form.Label className="fw-semibold fs-7">
                Training Dataset (.csv)
              </Form.Label>
              <Form.Control
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileChange}
                disabled={submitting}
              />
              <Form.Text className="text-muted fs-8">
                Required columns: core_avg, applied_avg, specialized_avg,
                R_score, I_score, A_score, S_score, E_score, C_score, strand,
                program.
              </Form.Text>
            </Form.Group>

            <div>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={submitting || !file}
                className="d-inline-flex align-items-center gap-2"
              >
                {submitting && <Spinner animation="border" size="sm" />}
                {submitting ? "Retraining Model..." : "Upload & Retrain Model"}
              </Button>
            </div>
          </Form>

          {error && (
            <Alert variant="danger" className="mt-3 mb-0 fs-7">
              {error}
            </Alert>
          )}

          {result && (
            <Alert variant="success" className="mt-3 mb-0 fs-7">
              <div className="fw-semibold mb-1">{result.message}</div>
              <div>
                Valid rows: {result.valid_rows} / {result.rows_uploaded} ·
                Balanced training rows: {result.balanced_rows} · Programs:{" "}
                {result.programs_count}
              </div>
              {result.metrics && (
                <div className="mt-1">
                  5-Fold CV — Top-1 Accuracy: {result.metrics.top1_accuracy}% ·
                  Top-4 Accuracy: {result.metrics.top4_hit_rate}% · Top-5
                  Accuracy: {result.metrics.top5_hit_rate}% · Precision:{" "}
                  {result.metrics.macro_precision}% · Recall:{" "}
                  {result.metrics.macro_recall}% · F1 Score:{" "}
                  {result.metrics.macro_f1}%
                </div>
              )}
            </Alert>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
}

export default AdminModelPage;
