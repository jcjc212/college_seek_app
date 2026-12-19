import { useState } from "react";
import {
  Container,
  Form,
  Button,
  Alert,
  Card,
  Spinner,
  Row,
  Col,
  Modal,
  Table,
} from "react-bootstrap";
import { adminFetch } from "../../utils/api";

const REQUIRED_COLUMNS = [
  "program",
  "strand",
  "core_avg",
  "applied_avg",
  "specialized_avg",
  "R_score",
  "I_score",
  "A_score",
  "S_score",
  "E_score",
  "C_score",
];

const SAMPLE_CSV_ROWS = [
  {
    program: "BS Information Technology",
    strand: "ICT",
    core_avg: "95.00",
    applied_avg: "95.00",
    specialized_avg: "95.00",
    R_score: 2,
    I_score: 1,
    A_score: 3,
    S_score: 3,
    E_score: 4,
    C_score: 20,
  },
  {
    program: "BS Nursing",
    strand: "STEM",
    core_avg: "91.00",
    applied_avg: "87.00",
    specialized_avg: "87.00",
    R_score: 9,
    I_score: 12,
    A_score: 8,
    S_score: 17,
    E_score: 11,
    C_score: 8,
  },
];

const SAMPLE_CSV_TEXT = [
  REQUIRED_COLUMNS.join(","),
  ...SAMPLE_CSV_ROWS.map((row) =>
    REQUIRED_COLUMNS.map((col) => row[col]).join(","),
  ),
].join("\n");

const METRIC_GUIDES = [
  {
    name: "Top-5 Accuracy",
    meaning:
      "How often the student's actual program appears anywhere in the top 5 recommendations.",
    example:
      "If 83 out of 100 BS Nursing students see BS Nursing in their top 5 recommendations, Top-5 Accuracy is 83%.",
  },
  {
    name: "Top-1 Accuracy",
    meaning:
      "How often the #1 recommendation matches the student's actual program.",
    example:
      "If 30 out of 100 students receive their actual program (such as BS Information Technology) as their #1 recommendation, Top-1 Accuracy is 30%.",
  },
  {
    name: "Top-1 Precision",
    meaning:
      "When the system recommends a program as #1, how often that #1 recommendation is the student's actual program.",
    example:
      "If the system recommends BS Nursing as #1 for 10 students and 8 of them have BS Nursing as their actual program, its precision is 80%.",
  },
  {
    name: "Top-1 Recall",
    meaning:
      "Out of all students whose actual program is a given course, how many received it as their #1 recommendation.",
    example:
      "If 20 rows in your CSV have BS Information Technology as the actual program and 6 of them received it as their #1 recommendation, its recall is 30%.",
  },
  {
    name: "Top-1 F1 Score",
    meaning:
      "A single combined score that balances Top-1 Precision and Top-1 Recall.",
    example:
      "If BS Nursing has high #1 precision (80%) but lower #1 recall (40%), the F1 score sits in between (around 53%) to show the overall balance.",
  },
];

const normalizeKey = (key) =>
  String(key)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

const isScalarMetric = (val) =>
  (typeof val === "number" && Number.isFinite(val)) ||
  (typeof val === "string" &&
    val.trim() !== "" &&
    Number.isFinite(parseFloat(val.replace("%", "").trim())));

const pickMetric = (obj, keys, seen = new Set()) => {
  if (!obj || typeof obj !== "object" || seen.has(obj)) return null;
  seen.add(obj);

  const normalizedTargets = new Set(keys.map(normalizeKey));

  // 1. Direct or normalized match at current level
  for (const [k, v] of Object.entries(obj)) {
    if (normalizedTargets.has(normalizeKey(k)) && isScalarMetric(v)) {
      return v;
    }
  }

  // 2. Search nested objects (e.g., { top5: { accuracy: 0.85 } })
  for (const v of Object.values(obj)) {
    if (v && typeof v === "object") {
      const found = pickMetric(v, keys, seen);
      if (found !== null) return found;
    }
  }

  return null;
};

const formatMetricPercent = (val) => {
  if (val === null || val === undefined || val === "") return "—";
  const cleaned =
    typeof val === "string"
      ? parseFloat(val.replace("%", "").trim())
      : Number(val);
  if (!Number.isFinite(cleaned)) return "—";
  // Convert 0..1 ratios to percentages; keep 0..100 values as-is
  const pct = cleaned >= 0 && cleaned <= 1 ? cleaned * 100 : cleaned;
  return `${pct.toFixed(2).replace(/\.00$/, "")}%`;
};

function AdminModelPage() {
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [copiedSample, setCopiedSample] = useState(false);

  const handleFileChange = (event) => {
    const selected = event.target.files?.[0] || null;
    setFile(selected);
    setError("");
  };

  const handleCopySampleCsv = async () => {
    try {
      await navigator.clipboard.writeText(SAMPLE_CSV_TEXT);
      setCopiedSample(true);
      setTimeout(() => setCopiedSample(false), 2000);
    } catch {
      setCopiedSample(false);
    }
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

  const rawMetrics =
    result?.metrics ??
    result?.data?.metrics ??
    result?.evaluation ??
    result?.report ??
    null;

  const metricCards = rawMetrics
    ? [
        {
          label: "Top-5 Accuracy",
          value:
            pickMetric(rawMetrics, [
              "top5_hit_rate",
              "top5_accuracy",
              "top_5_accuracy",
              "top5",
              "top_5",
              "hit_rate_5",
              "hit_at_5",
              "recall_at_5",
              "top_k_5",
              "top5_score",
              "top5_rate",
              "top5_hit_rate_pct",
              "top_5_hit_rate",
              "in_top_5",
            ]) ??
            pickMetric(result, [
              "top5_hit_rate",
              "top5_accuracy",
              "top_5_accuracy",
              "hit_rate_5",
              "hit_at_5",
            ]),
          hint: "Listed program appears in the top 5 suggestions.",
        },
        {
          label: "Top-1 Accuracy",
          value: pickMetric(rawMetrics, [
            "top1_accuracy",
            "top_1_accuracy",
            "accuracy",
            "top1",
          ]),
          hint: "#1 suggestion matches the student's listed program.",
        },
        {
          label: "Top-1 Precision",
          value: pickMetric(rawMetrics, [
            "macro_precision",
            "precision_macro",
            "top1_precision",
            "precision",
          ]),
          hint: "How often the #1 picks made match the listed program.",
        },
        {
          label: "Top-1 Recall",
          value: pickMetric(rawMetrics, [
            "macro_recall",
            "recall_macro",
            "top1_recall",
            "recall",
          ]),
          hint: "How often a program was picked #1 across all its CSV rows.",
        },
        {
          label: "Top-1 F1 Score",
          value: pickMetric(rawMetrics, [
            "macro_f1",
            "f1_macro",
            "macro_f1_score",
            "top1_f1",
            "f1_score",
            "f1",
          ]),
          hint: "Combined balance of Precision and Recall.",
        },
      ]
    : [];

  return (
    <Container className="py-4 px-md-5 px-3 d-flex gap-4 flex-column admin-pages bg-light">
      <div className="d-flex justify-content-between align-items-start gap-3">
        <div className="d-flex flex-column gap-1 text-start">
          <h5 className="d-flex justify-content-start admin-heading m-0">
            Model Training
          </h5>
          <p className="d-flex justify-content-start text-start admin-subheading mb-0">
            Update college program recommendations from a CSV spreadsheet file
          </p>
        </div>

        <Button
          type="button"
          variant="outline-secondary"
          size="sm"
          aria-label="Model training guide"
          title="Help guide"
          onClick={() => setShowHelpModal(true)}
          className="rounded-circle d-inline-flex align-items-center justify-content-center fw-bold flex-shrink-0"
          style={{ width: "32px", height: "32px" }}
        >
          ?
        </Button>
      </div>
      <hr className="w-100 my-0 divider" />

      <Row className="g-3 text-start">
        <Col lg={5}>
          <Card className="border-0 shadow-sm h-100 p-3">
            <Card.Body className="d-flex flex-column gap-2">
              <p className="fw-semibold mb-0 fs-6 text-primary">
                What Training Does
              </p>
              <p className="fs-7 text-muted mb-0">
                Reads your CSV rows, balances smaller programs, calculates
                typical grade, RIASEC score, and strand patterns for each
                program, runs a quality check, and saves the updated model for
                new student recommendations.
              </p>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={7}>
          <Card className="border-0 shadow-sm h-100 p-3">
            <Card.Body className="d-flex flex-column gap-2">
              <p className="fw-semibold mb-0 fs-6 text-primary">
                Before You Upload
              </p>
              <ol className="fs-7 mb-0 ps-3 d-flex flex-column gap-1 text-muted">
                <li>
                  Save your spreadsheet as a <strong>.csv</strong> file (
                  <em>File &gt; Download/Save As &gt; CSV</em>).
                </li>
                <li>
                  Use these 11 headers in row 1:{" "}
                  <span className="fw-semibold text-dark">
                    {REQUIRED_COLUMNS.join(", ")}
                  </span>
                </li>
                <li>
                  Pick your file below and click{" "}
                  <strong>Upload &amp; Retrain Model</strong>.
                </li>
              </ol>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Card className="border-0 shadow-sm p-3 text-start">
        <Card.Body>
          <Form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
            <Form.Group controlId="csvDatasetUpload">
              <Form.Label className="fw-semibold fs-7">
                Student Records File (.csv)
              </Form.Label>
              <Form.Control
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileChange}
                disabled={submitting}
              />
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
                {submitting ? "Updating Model..." : "Upload & Retrain Model"}
              </Button>
            </div>
          </Form>

          {error && (
            <Alert variant="danger" className="mt-3 mb-0 fs-7">
              <div className="fw-semibold mb-1">Update failed</div>
              <div>{error}</div>
            </Alert>
          )}
        </Card.Body>
      </Card>

      {result && (
        <Card className="border-0 shadow-sm p-3 text-start">
          <Card.Body className="d-flex flex-column gap-3">
            <Alert variant="success" className="mb-0 fs-7">
              <div className="fw-semibold">{result.message}</div>
              <div className="mt-1">
                Usable rows: <strong>{result.valid_rows}</strong> /{" "}
                <strong>{result.rows_uploaded}</strong> · Balanced rows:{" "}
                <strong>{result.balanced_rows}</strong> · Programs:{" "}
                <strong>{result.programs_count}</strong>
              </div>
            </Alert>

            {metricCards.length > 0 ? (
              <div>
                <div className="d-flex justify-content-between align-items-baseline flex-wrap gap-1 mb-2">
                  <span className="text-muted fs-8">
                    Checked against the <strong>program</strong> column in your
                    CSV
                  </span>
                </div>

                <Row className="g-2">
                  {metricCards.map((item) => (
                    <Col key={item.label} xs={12} sm={6} lg={4}>
                      <Card className="border h-100 bg-light">
                        <Card.Body className="p-3">
                          <div className="d-flex justify-content-between align-items-center mb-1">
                            <span className="fw-semibold fs-7">
                              {item.label}
                            </span>
                            <span className="fw-bold text-success fs-5">
                              {formatMetricPercent(item.value)}
                            </span>
                          </div>
                          <p className="text-muted fs-8 mb-0">{item.hint}</p>
                        </Card.Body>
                      </Card>
                    </Col>
                  ))}
                </Row>

                {metricCards.some((m) => m.value === null) && (
                  <details className="mt-2 fs-8 text-muted">
                    <summary>inspect raw metrics payload</summary>
                    <pre className="mt-1 p-2 bg-light border rounded mb-0">
                      {JSON.stringify(rawMetrics, null, 2)}
                    </pre>
                  </details>
                )}
              </div>
            ) : (
              <Alert variant="warning" className="mb-0 fs-7">
                Metrics were not returned in the training response.
              </Alert>
            )}
          </Card.Body>
        </Card>
      )}

      <Modal
        show={showHelpModal}
        onHide={() => setShowHelpModal(false)}
        size="lg"
        centered
        scrollable
      >
        <Modal.Header closeButton>
          <Modal.Title className="fs-6 fw-bold">
            Model Training Guide
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="d-flex flex-column gap-4 text-start fs-7">
          {/* 1. What Training Does */}
          <section className="d-flex flex-column gap-2">
            <div className="fw-semibold text-primary fs-6">
              1. What Is Training a Model and What Does It Do?
            </div>
            <p className="text-muted mb-1">
              Training a model means teaching the system how to recommend
              college programs using real student examples from your CSV file.
            </p>
            <ol className="text-muted mb-0 ps-3 d-flex flex-column gap-1">
              <li>
                <strong>Checks your file:</strong> Reads each student&apos;s
                strand, grades, RIASEC scores, and college program.
              </li>
              <li>
                <strong>Learns typical patterns:</strong> Finds what grades,
                interests, and strands are most common for each program.
              </li>
              <li>
                <strong>Tests and updates the system:</strong> Checks how well
                those patterns work and saves them so students get updated
                recommendations.
              </li>
            </ol>
          </section>

          <hr className="my-0" />

          {/* 2. Sample CSV */}
          <section className="d-flex flex-column gap-2">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
              <span className="fw-semibold text-primary fs-6">
                2. Sample CSV
              </span>
              <Button
                type="button"
                variant="outline-primary"
                size="sm"
                onClick={handleCopySampleCsv}
              >
                {copiedSample ? "Copied" : "Copy Sample CSV"}
              </Button>
            </div>
            <p className="text-muted mb-1">
              Row 1 must use these exact column names, followed by one student
              per row:
            </p>

            <div className="table-responsive border rounded">
              <Table size="sm" striped bordered hover className="mb-0 fs-8">
                <thead className="table-light">
                  <tr>
                    {REQUIRED_COLUMNS.map((col) => (
                      <th key={col} className="text-nowrap">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {SAMPLE_CSV_ROWS.map((row, idx) => (
                    <tr key={idx}>
                      {REQUIRED_COLUMNS.map((col) => (
                        <td key={col} className="text-nowrap">
                          {row[col]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </section>

          <hr className="my-0" />

          {/* 3. Metric Meanings & Examples */}
          <section className="d-flex flex-column gap-2">
            <div className="fw-semibold text-primary fs-6">
              3. What Each Metric Result Means
            </div>

            <div className="d-flex flex-column gap-2">
              {METRIC_GUIDES.map((metric) => (
                <Card key={metric.name} className="border bg-light">
                  <Card.Body className="p-3 d-flex flex-column gap-1">
                    <div className="fw-semibold text-dark">{metric.name}</div>
                    <div className="text-muted">{metric.meaning}</div>
                    <div className="text-dark fs-8">
                      <strong>Example:</strong> {metric.example}
                    </div>
                  </Card.Body>
                </Card>
              ))}
            </div>

            <Alert variant="info" className="mt-2 mb-0 fs-8">
              <div className="fw-semibold mb-1">
                Understanding Top-1 vs. Top-5 Results
              </div>
              <p className="mb-0">
                Because similar programs share the same strands, interest, and
                grades, a student&apos;s actual program often ranks #2 or #3
                instead of #1. That is why Top-5 Accuracy gives a more realistic
                measure of the model&apos;s recommendations.
              </p>
            </Alert>
          </section>
        </Modal.Body>

        <Modal.Footer>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setShowHelpModal(false)}
          >
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}

export default AdminModelPage;
