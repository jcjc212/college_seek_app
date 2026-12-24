import {
  Container,
  Card,
  Row,
  Col,
  Form,
  Table,
  Badge,
  ProgressBar,
  ButtonGroup,
  Button,
  OverlayTrigger,
  Tooltip,
  Spinner,
} from "react-bootstrap";
import { useState, useEffect } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";
import { adminFetch } from "../../utils/api";
import "../../admin.css";
import LoadingSpinner from "../../components/common/LoadingSpinner";

const CHART_GREEN = "#556b2f";

const DEFAULT_SCHOOL_YEARS = [
  "2026-2027",
  "2025-2026",
  "2024-2025",
  "2023-2024",
];

const TRAIT_OPTIONS = [
  { code: "R", label: "Realistic (R)", short: "R" },
  { code: "I", label: "Investigative (I)", short: "I" },
  { code: "A", label: "Artistic (A)", short: "A" },
  { code: "S", label: "Social (S)", short: "S" },
  { code: "E", label: "Enterprising (E)", short: "E" },
  { code: "C", label: "Conventional (C)", short: "C" },
];

const GRADE_RANGES = [
  { min: 90, max: 100, label: "90–100" },
  { min: 85, max: 89.99, label: "85–89" },
  { min: 80, max: 84.99, label: "80–84" },
  { min: 75, max: 79.99, label: "75–79" },
  { min: 0, max: 74.99, label: "Below 75" },
];

const STRAND_ACRONYMS = [
  "STEM",
  "ABM",
  "HUMSS",
  "ICT",
  "HE",
  "IA",
  "GAS",
  "TVL",
];

const formatStrand = (raw) => {
  const value = String(raw || "").trim();
  if (!value) return "—";

  const upper = value.toUpperCase();
  const match = STRAND_ACRONYMS.find(
    (code) =>
      upper === code ||
      upper.startsWith(`${code} `) ||
      upper.startsWith(`${code}-`) ||
      upper.startsWith(`${code}–`) ||
      upper.includes(`(${code})`),
  );
  if (match) return match;

  const [prefix] = value.split(/\s*[-–:]\s*/);
  return prefix.trim() || value;
};

const formatTopStrandCell = (raw) => {
  const value = String(raw || "").trim();
  if (!value || value === "—") return "—";
  const pctMatch = value.match(/\((\d+(?:\.\d+)?%)\)\s*$/);
  const namePart = pctMatch ? value.slice(0, pctMatch.index).trim() : value;
  const acronym = formatStrand(namePart);
  return pctMatch ? `${acronym} (${pctMatch[1]})` : acronym;
};

function formatGradeRange(avg) {
  const num = Number(avg);
  if (Number.isNaN(num)) return avg;
  const match = GRADE_RANGES.find((r) => num >= r.min && num <= r.max);
  return match ? match.label : `${num}`;
}

function AdminAnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // "historical_baseline" | "all" | "sy:YYYY-YYYY"
  const [recordFilter, setRecordFilter] = useState("historical_baseline");
  const [strand, setStrand] = useState("all");
  const [trait, setTrait] = useState("I");
  const [program, setProgram] = useState("");

  // Toggle between Recharts view and Progress Bar view
  const [traitView, setTraitView] = useState("chart"); // "chart" | "bars"
  const [profileView, setProfileView] = useState("chart"); // "chart" | "bars"

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      setError(null);
      try {
        const isSchoolYear = recordFilter.startsWith("sy:");
        const sourceParam = isSchoolYear ? "school_year" : recordFilter;
        const params = new URLSearchParams({
          source: sourceParam,
          strand,
          trait,
        });
        if (isSchoolYear) {
          params.set("school_year", recordFilter.replace("sy:", ""));
        }
        if (program) params.set("program", program);

        const res = await adminFetch(`/admin/analytics/?${params.toString()}`);
        if (!res.ok) {
          throw new Error(`Request failed (${res.status})`);
        }
        const json = await res.json();
        setData(json);

        const validPrograms = json.filters?.programs || [];
        if (
          validPrograms.length > 0 &&
          (!program || !validPrograms.includes(program))
        ) {
          setProgram(json.filters.selected_program || validPrograms[0]);
        }
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [recordFilter, strand, trait, program]);

  if (loading && !data) {
    return (
      <Container className="py-4 px-md-5 px-3 d-flex gap-4 flex-column admin-pages bg-light">
        <LoadingSpinner message="Loading analytics..." fullScreen={true} />
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="py-4 px-md-5 px-3 d-flex gap-4 flex-column admin-pages bg-light">
        <p className="text-center text-danger my-5">Error: {error.message}</p>
      </Container>
    );
  }

  const schoolYearOptions =
    data?.filters?.school_years?.length > 0
      ? data.filters.school_years
      : DEFAULT_SCHOOL_YEARS;

  const isEmptyCohort = (data?.kpis?.total_records ?? 0) === 0;
  const traitItems = data?.trait_to_programs?.items || [];
  const maxTraitCount = Math.max(1, ...traitItems.map((i) => i.count));
  const programsList = data?.filters?.programs || [];

  const radarData = TRAIT_OPTIONS.map(({ code, label, short }) => ({
    trait: short,
    fullLabel: label,
    score: data?.program_profile?.averages?.[code] ?? 0,
  }));

  const maxAvg = Math.max(20, ...radarData.map((d) => d.score));
  const radarMax = Math.ceil(maxAvg / 5) * 5;

  const barHeight = 320;

  return (
    <Container className="py-4 px-md-5 px-3 d-flex gap-4 flex-column admin-pages bg-light">
      {/* Header */}
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
        <div className="d-flex flex-column gap-1">
          <h5 className="d-flex align-items-center justify-content-start admin-heading m-0 gap-2">
            Analytics
            {loading && (
              <Spinner
                animation="border"
                size="sm"
                className="text-muted"
                aria-label="Refreshing analytics"
              />
            )}
          </h5>
          <p className="d-flex justify-content-start text-start admin-subheading m-0">
            See which college programs students with each RIASEC interest joined
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <Form.Select
            size="sm"
            style={{ width: 180 }}
            value={recordFilter}
            onChange={(e) => setRecordFilter(e.target.value)}
          >
            <option value="historical_baseline">College Records</option>
            <optgroup label="By School Year">
              {schoolYearOptions.map((sy) => (
                <option key={sy} value={`sy:${sy}`}>
                  S.Y. {sy}
                </option>
              ))}
            </optgroup>
            <option value="all">All Records</option>
          </Form.Select>

          <Form.Select
            size="sm"
            style={{ width: 150 }}
            value={strand}
            onChange={(e) => setStrand(e.target.value)}
          >
            <option value="all">All Strands</option>
            {data?.filters?.strands?.map((s) => (
              <option key={s} value={s}>
                {formatStrand(s)}
              </option>
            ))}
          </Form.Select>
        </div>
      </div>

      <hr className="w-100 my-0 divider" />

      {/* Summary Cards */}
      <Row>
        <Col md={3} sm={6} className="p-2">
          <Card
            className="rounded-3 text-primary-emphasis py-3 border h-100"
            bg="primary-subtle"
          >
            <Card.Body className="d-flex gap-2 justify-content-center align-items-center">
              <i className="bi bi-people fs-3 flex-shrink-0"></i>
              <div className="text-start">
                <p className="small mb-0">Students</p>
                <h5 className="fw-bold m-0 text-black">
                  {data?.kpis?.total_records ?? 0}
                </h5>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3} sm={6} className="p-2">
          <Card
            className="rounded-3 text-primary-emphasis py-3 border h-100"
            bg="primary-subtle"
          >
            <Card.Body className="d-flex gap-2 justify-content-center align-items-center">
              <i className="bi bi-mortarboard fs-3 flex-shrink-0"></i>
              <div className="text-start">
                <p className="small mb-0">Programs</p>
                <h5 className="fw-bold m-0 text-black">
                  {data?.kpis?.program_count ?? 0}
                </h5>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3} sm={6} className="p-2">
          <Card
            className="rounded-3 text-primary-emphasis py-3 border h-100"
            bg="primary-subtle"
          >
            <Card.Body className="d-flex gap-2 justify-content-center align-items-center">
              <i className="bi bi-bar-chart fs-3 flex-shrink-0"></i>
              <div className="text-start">
                <p className="small mb-0">Top Interest</p>
                <h6 className="fw-bold m-0 text-black text-nowrap">
                  {data?.kpis?.top_trait || "—"}
                </h6>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3} sm={6} className="p-2">
          <Card
            className="rounded-3 text-primary-emphasis py-3 border h-100"
            bg="primary-subtle"
          >
            <Card.Body className="d-flex gap-2 justify-content-center align-items-center">
              <i className="bi bi-award fs-3 flex-shrink-0"></i>
              <div className="text-start">
                <p className="small mb-0">Top Strand</p>
                <h5 className="fw-bold m-0 text-black">
                  {data?.kpis?.top_strand
                    ? formatStrand(data.kpis.top_strand)
                    : "—"}
                </h5>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Stacked Full-Width Charts */}
      <Row className="g-3">
        {/* Top: Programs by Interest */}
        <Col xs={12}>
          <Card className="py-2 border">
            <Card.Body className="d-flex flex-column gap-3">
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
                <div>
                  <h5 className="text-start admin-heading mb-1">
                    Programs by Interest
                  </h5>
                  <p className="text-start admin-subheading m-0">
                    Where {data?.trait_to_programs?.trait_label} students went (
                    {data?.trait_to_programs?.sample_size ?? 0} students).
                  </p>
                </div>
                <div className="d-flex flex-wrap gap-2 align-items-center">
                  <ButtonGroup size="sm">
                    <Button
                      variant={
                        traitView === "chart"
                          ? "secondary"
                          : "outline-secondary"
                      }
                      onClick={() => setTraitView("chart")}
                    >
                      Chart
                    </Button>
                    <Button
                      variant={
                        traitView === "bars" ? "secondary" : "outline-secondary"
                      }
                      onClick={() => setTraitView("bars")}
                    >
                      Bars
                    </Button>
                  </ButtonGroup>

                  <Form.Select
                    size="sm"
                    style={{ width: 175 }}
                    value={trait}
                    onChange={(e) => setTrait(e.target.value)}
                  >
                    {TRAIT_OPTIONS.map((t) => (
                      <option key={t.code} value={t.code}>
                        {t.label}
                      </option>
                    ))}
                  </Form.Select>
                </div>
              </div>

              {traitItems.length === 0 ? (
                <div
                  className="d-flex align-items-center justify-content-center text-muted fs-7"
                  style={{ height: barHeight }}
                >
                  No students match this filter.
                </div>
              ) : traitView === "chart" ? (
                <div style={{ width: "100%", height: barHeight }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={traitItems}
                      layout="vertical"
                      margin={{ top: 4, right: 24, left: 8, bottom: 4 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                      <XAxis
                        type="number"
                        allowDecimals={false}
                        tick={{ fontSize: 12 }}
                      />
                      <YAxis
                        type="category"
                        dataKey="program"
                        width={210}
                        tick={{ fontSize: 12 }}
                      />
                      <RechartsTooltip
                        formatter={(value, _name, props) => [
                          `${value} students (${props.payload.percentage}%)`,
                          "Count",
                        ]}
                      />
                      <Bar
                        dataKey="count"
                        fill={CHART_GREEN}
                        radius={[0, 4, 4, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="d-flex flex-column gap-2 mt-1">
                  {traitItems.map((item) => (
                    <div
                      key={item.program}
                      className="d-flex flex-column gap-1"
                    >
                      <div className="d-flex justify-content-between gap-2">
                        <span className="text-start fs-7">{item.program}</span>
                        <span className="text-end fs-7 text-nowrap">
                          {item.count} students ({item.percentage}%)
                        </span>
                      </div>
                      <ProgressBar
                        now={(item.count / maxTraitCount) * 100}
                        variant="secondary"
                        style={{ height: "10px" }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Bottom: Average Scores by Program */}
        <Col xs={12}>
          <Card className="py-2 border">
            <Card.Body className="d-flex flex-column gap-3">
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
                <div>
                  <h5 className="text-start admin-heading mb-1">
                    Average Scores by Program
                  </h5>
                  <p className="text-start admin-subheading m-0">
                    {data?.program_profile?.sample_size ?? 0} students in this
                    program (scale: 0–{radarMax}).
                  </p>
                </div>
                <div className="d-flex flex-wrap gap-2 align-items-center">
                  <ButtonGroup size="sm">
                    <Button
                      variant={
                        profileView === "chart"
                          ? "secondary"
                          : "outline-secondary"
                      }
                      onClick={() => setProfileView("chart")}
                    >
                      Radar
                    </Button>
                    <Button
                      variant={
                        profileView === "bars"
                          ? "secondary"
                          : "outline-secondary"
                      }
                      onClick={() => setProfileView("bars")}
                    >
                      Bars
                    </Button>
                  </ButtonGroup>

                  <Form.Select
                    size="sm"
                    style={{ width: 240, maxWidth: "100%" }}
                    value={program}
                    onChange={(e) => setProgram(e.target.value)}
                    disabled={programsList.length === 0}
                  >
                    {programsList.length === 0 ? (
                      <option value="">No programs available</option>
                    ) : (
                      programsList.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))
                    )}
                  </Form.Select>
                </div>
              </div>

              {isEmptyCohort ? (
                <div
                  className="d-flex align-items-center justify-content-center text-muted fs-7"
                  style={{ height: 320 }}
                >
                  No program scores available for this filter.
                </div>
              ) : profileView === "chart" ? (
                <div style={{ width: "100%", height: 320 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={radarData}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="trait" tick={{ fontSize: 12 }} />
                      <PolarRadiusAxis
                        angle={30}
                        domain={[0, radarMax]}
                        tick={{ fontSize: 10 }}
                      />
                      <RechartsTooltip
                        formatter={(value, _name, props) => [
                          `${value} / ${radarMax}`,
                          props.payload.fullLabel,
                        ]}
                      />
                      <Radar
                        name="Average"
                        dataKey="score"
                        stroke={CHART_GREEN}
                        fill={CHART_GREEN}
                        fillOpacity={0.35}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="d-flex flex-column gap-2 mt-1">
                  {TRAIT_OPTIONS.map(({ code, label }) => {
                    const val = data?.program_profile?.averages?.[code] ?? 0;
                    return (
                      <div key={code} className="d-flex flex-column gap-1">
                        <div className="d-flex justify-content-between">
                          <span className="text-start fs-7">{label}</span>
                          <span className="text-end fs-7">
                            {val} / {radarMax}
                          </span>
                        </div>
                        <ProgressBar
                          now={Math.min(100, (val / radarMax) * 100)}
                          variant="secondary"
                          style={{ height: "10px" }}
                        />
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="d-flex flex-wrap gap-2 pt-3 border-top">
                {data?.program_profile?.top_strand && (
                  <Badge
                    bg="primary-subtle"
                    text="dark"
                    className="border fw-normal"
                  >
                    Common Strand:{" "}
                    {formatStrand(data.program_profile.top_strand)} (
                    {data.program_profile.top_strand_pct}%)
                  </Badge>
                )}
                {data?.program_profile?.avg_grade !== null &&
                  data?.program_profile?.avg_grade !== undefined && (
                    <OverlayTrigger
                      placement="top"
                      overlay={
                        <Tooltip id="avg-grade-tooltip">
                          Average grade only includes Applied, Specialized,
                          PerDev, and MIL subjects (exact mean:{" "}
                          {data.program_profile.avg_grade}).
                        </Tooltip>
                      }
                    >
                      <Badge
                        bg="primary-subtle"
                        text="dark"
                        className="border fw-normal d-inline-flex align-items-center gap-1"
                        style={{ cursor: "help" }}
                      >
                        Average Grade:{" "}
                        {formatGradeRange(data.program_profile.avg_grade)}
                        <i className="bi bi-info-circle text-muted"></i>
                      </Badge>
                    </OverlayTrigger>
                  )}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Summary Table */}
      <Card className="py-2 border">
        <Card.Body className="d-flex flex-column gap-3">
          <div>
            <h5 className="text-start admin-heading mb-1">Program Summary</h5>
            <p className="text-start admin-subheading m-0">
              Main interest and common strand for each program.
            </p>
          </div>
          <Table responsive hover className="align-middle mb-0 fs-7">
            <thead className="table-light">
              <tr>
                <th>Program</th>
                <th>Students</th>
                <th>Main Interest</th>
                <th>Common Strand</th>
              </tr>
            </thead>
            <tbody>
              {(data?.summary_table || []).length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center text-muted py-4">
                    No records match this filter.
                  </td>
                </tr>
              ) : (
                data.summary_table.map((row) => (
                  <tr key={row.program}>
                    <td className="fw-medium">{row.program}</td>
                    <td>{row.tracked_n}</td>
                    <td>{row.dominant_trait}</td>
                    <td>{formatTopStrandCell(row.top_strand)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default AdminAnalyticsPage;
