import { Row, Col, Container, Form, Button } from "react-bootstrap";
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import EmailAddress from "../../components/common/EmailAddress";
import {
  SendButton,
  RetakeButton,
  MapButton,
  ListButton,
} from "../../components/common/seekappButton";
import ProgramResult from "../../components/student/programResult";
import UniversityResult from "../../components/student/universityResult";
import UniversityFilter from "../../components/common/UniversityFilter";
import { RiasecGraph } from "../../components/common/RiasecInfo";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { clearAssessmentDraft } from "../../components/student/assessmentDraft";

const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

function ResultPage() {
  const navigate = useNavigate();
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState([]);
  const [selectedType, setSelectedType] = useState([]);
  const [showUniversities, setShowUniversities] = useState(false);
  const { resultId } = useParams();
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [email, setEmail] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailMessage, setEmailMessage] = useState(null);
  const [copied, setCopied] = useState(false);
  const [mapMode, setMapMode] = useState(false);

  const handleCopyId = async () => {
    if (!result?.result_id) return;
    try {
      await navigator.clipboard.writeText(String(result.result_id));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = String(result.result_id);
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSelectProgram = (program) => {
    setSelectedProgram(program);
    setShowUniversities(true);
    if (window.innerWidth < 992) {
      window.scrollTo(0, 0);
    }
  };

  const handleBack = () => {
    setShowUniversities(false);
    window.scrollTo(0, 0);
  };

  const hideOnMobileUniView = showUniversities ? "d-none d-lg-flex" : "";

  useEffect(() => {
    setResult(null);
    setError(null);
    setSelectedProgram(null);
    setShowUniversities(false);
    setMapMode(false);

    const fetchResult = async () => {
      try {
        const response = await fetch(`${BASEURL}/results/${resultId}/`);
        const contentType = response.headers.get("content-type");

        if (!response.ok) {
          console.error("Email API response:", {
            status: response.status,
            data,
          });

          throw new Error(
            data.details
              ? `${data.error}: ${data.details}`
              : data.error ||
                  `Unable to send your results (error ${response.status}).`,
          );
        }

        if (!contentType?.includes("application/json")) {
          const responseText = await response.text();
          console.error("Expected JSON but received:", responseText);
          throw new Error("The server returned an invalid response.");
        }

        const data = await response.json();
        setResult(data);
      } catch (error) {
        console.error("Failed to fetch result:", error);
        setError(error);
      }
    };

    fetchResult();
  }, [resultId]);

  const handleSendEmail = async (e) => {
    e.preventDefault();

    const trimmed = email.trim();
    if (!trimmed) {
      setEmailMessage({
        type: "danger",
        text: "Please enter your email address.",
      });
      return;
    }

    setSendingEmail(true);
    setEmailMessage({
      type: "muted",
      text: "Sending... this can take up to a minute the first time.",
    });

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 60000);

    try {
      const response = await fetch(`${BASEURL}/results/${resultId}/email/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
        signal: controller.signal,
      });

      const text = await response.text();
      let data = {};
      try {
        data = JSON.parse(text);
      } catch {
        console.error("Failed to parse JSON:", text);
        throw new Error("Invalid response from server.");
      }

      if (!response.ok) {
        throw new Error(
          data.error ||
            `Unable to send your results (error ${response.status}).`,
        );
      }

      setEmailMessage({
        type: "success",
        text: "Your results have been sent to your email!",
      });
      setEmail("");
    } catch (error) {
      console.error("Email sending error:", error);
      setEmailMessage({
        type: "danger",
        text:
          error.name === "AbortError"
            ? "Sending is taking too long. Please try again."
            : error.message === "Failed to fetch"
              ? "Couldn't reach the server. Please try again in a moment."
              : error.message,
      });
    } finally {
      clearTimeout(timer);
      setSendingEmail(false);
    }
  };

  const handleRetakeAssessment = () => {
    clearAssessmentDraft();
    navigate("/seek-my-college");
  };

  if (error) return <p className="text-center text-danger">{error.message}</p>;

  if (!result)
    return <LoadingSpinner message="Loading results..." fullScreen={false} />;

  return (
    <Container className="min-vh-100 pb-5">
      <Row
        className={`gap-4 d-flex justify-content-center align-items-stretch py-3 px-md-5 px-4 ${hideOnMobileUniView}`}
      >
        <Col
          className="bg-primary-subtle border border-primary-subtle rounded text-start"
          xs={12}
          md={5}
        >
          <div className="p-3 h-100">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
              <p className="fw-bold text-primary mb-0">
                Result ID : {result.result_id}
              </p>
              <Button
                variant={copied ? "primary" : "outline-primary"}
                size="sm"
                className="d-inline-flex align-items-center gap-1 fs-8 rounded-pill"
                onClick={handleCopyId}
              >
                <i className={`bi ${copied ? "bi-check2" : "bi-clipboard"}`} />
                <span>{copied ? "Copied!" : "Copy ID"}</span>
              </Button>
            </div>

            <p className="small text-primary">
              Please take note of this Result ID. You will need it to access
              your results in the future.
            </p>

            <p className="small mb-0 text-primary">
              You may also share this ID with your guidance advocate if you
              would like additional guidance.
            </p>
          </div>
        </Col>

        <Col
          className="bg-primary-subtle border border-primary-subtle rounded"
          xs={12}
          md={6}
        >
          <div className="p-3 text-center h-100 d-flex align-items-center justify-content-center flex-column">
            <p className="fw-bold fs-5 mb-1">Receive a copy of your results</p>
            <p className="text-muted small">
              Enter your email address to receive a copy of your results
            </p>
            <br />
            <Form onSubmit={handleSendEmail} className = "w-75">
              <div className="d-flex justify-content-center gap-2">
                <EmailAddress email={email} setEmail={setEmail} />
                <SendButton disabled={sendingEmail} />
              </div>
              <div className="d-flex justify-content-center mt-2">
                {emailMessage && (
                  <p className={`small mt-2 mb-0 text-${emailMessage.type}`}>
                    {emailMessage.text}
                  </p>
                )}
              </div>
            </Form>
          </div>
        </Col>
      </Row>

      <Row className={`px-md-5 px-2 ${hideOnMobileUniView}`}>
        <Col xs={12}>
          <RiasecGraph results={result.riasec} />
        </Col>
      </Row>

      <Row className="d-flex justify-content-center align-items-stretch p-md-5 p-2 text-start h-90 results-split-row">
        <Col
          xs={12}
          lg={4}
          className={`h-100 ${showUniversities ? "d-none d-lg-block" : ""}`}
        >
          <div className="mb-3 px-2">
            <h3>Programs</h3>
            <p className="text-muted small mb-0 d-lg-none">
              Select program to view universities offering it.
            </p>
          </div>
          <div className="h-100 overflow-scroll px-1">
            <ProgramResult
              programs={result.programs}
              onSelectProgram={handleSelectProgram}
              selectedProgram={selectedProgram}
            />
          </div>
        </Col>
        <Col
          xs={12}
          lg={8}
          className={`h-100 ${showUniversities ? "" : "d-none d-lg-block"}`}
        >
          <Button
            variant="outline-primary"
            size="md"
            className="d-lg-none mb-3 border-0"
            onClick={handleBack}
          >
            <span>
              <i className="bi bi-chevron-left"></i>
            </span>
            Back to Programs
          </Button>
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 px-2">
            <div>
              <h3 className="mb-0">Universities</h3>
              {selectedProgram && (
                <p className="text-muted small mb-0 mt-2 d-lg-none">
                  <span className="fw-semibold text-primary">
                    {selectedProgram.name || selectedProgram.program_name}
                  </span>
                </p>
              )}
            </div>

            <div className="d-flex align-items-center gap-2">
              <Button
                variant="brand"
                size="sm"
                onClick={() => setMapMode((m) => !m)}
              >
                {mapMode ? "View List" : "View Map"}
              </Button>
              <UniversityFilter
                selectedLocation={selectedLocation}
                setSelectedLocation={setSelectedLocation}
                selectedType={selectedType}
                setSelectedType={setSelectedType}
              />
            </div>
          </div>
          <div className="border rounded m-2 h-100 overflow-auto scroll">
            {selectedProgram ? (
              <UniversityResult
                program={selectedProgram}
                selectedLocation={selectedLocation}
                selectedType={selectedType}
                setSelectedType={setSelectedType}
                mapMode={mapMode}
              />
            ) : (
              <div className="h-100 d-flex flex-column align-items-center bg-white justify-content-center text-center p-4 text-muted">
                <p className="fw-semibold text-primary mb-1">
                  Select a program to see universities
                </p>
                <p className="small mb-0">
                  Choose any recommended program on the left to view schools
                  that offer it.
                </p>
              </div>
            )}
          </div>
        </Col>
      </Row>

      <div
        className={`d-flex flex-wrap justify-content-center align-items-center mt-2 px-4 text-white ${showUniversities ? "d-none d-lg-flex" : ""}`}
      >
        <h6 className="fs-7">
          <b>Disclaimer:</b> University information is gathered from publicly
          available university websites and official pages and may change
          without prior notice. SEEK-APP's recommendations are intended only to
          guide students in making informed college decisions and do not
          guarantee admission to any university or program.
        </h6>
        <RetakeButton handleRetakeAssessment={handleRetakeAssessment} />
      </div>
    </Container>
  );
}

export default ResultPage;
