import { Row, Col, Container, Form, Button } from "react-bootstrap";
import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import EmailAddress from "../../components/common/EmailAddress";
import { SendButton } from "../../components/common/seekappButton";
import ProgramResult from "../../components/student/programResult";
import UniversityResult from "../../components/student/universityResult";
import UniversityFilter from "../../components/common/UniversityFilter";
import { RetakeButton } from "../../components/common/seekappButton";
import { RiasecGraph } from "../../components/common/RiasecInfo";
import LoadingSpinner from "../../components/common/LoadingSpinner";

const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

function ResultPage() {
  const navigate = useNavigate();
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState([]);
  const [minTuition, setMinTuition] = useState("");
  const [maxTuition, setMaxTuition] = useState("");
  const [currentStep, setCurrentStep] = useState(0);
  const [showUniversities, setShowUniversities] = useState(false);
  const { resultId } = useParams();
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [email, setEmail] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailMessage, setEmailMessage] = useState(null);

  const handleSelectProgram = (program) => {
    setSelectedProgram(program);
    setShowUniversities(true);
    window.scrollTo(0, 0);
  };

  const handleBack = () => {
    setShowUniversities(false);
    window.scrollTo(0, 0);
  };

  const hideOnMobileUniView = showUniversities ? "d-none d-md-flex" : "";

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const response = await fetch(`${BASEURL}/results/${resultId}/`);

        const contentType = response.headers.get("content-type");

        if (!response.ok) {
          const errorText = await response.text();
          console.error("API Error:", errorText);
          throw new Error(`Request failed: ${response.status}`);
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
        // the server sent something that isn't JSON, handled below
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
    localStorage.removeItem("collegeSeekAssessmentDraft");
    navigate("/seek-my-college");
  };

  if (error) return <p className="text-center text-danger">{error.message}</p>;
  if (!result)
    return <LoadingSpinner message="Loading results..." fullScreen={false} />;

  return (
    <Container className="vh-100">
      <Row
        className={`gap-4 d-flex justify-content-center align-items-stretch py-3 px-md-5 px-4 ${hideOnMobileUniView}`}
      >
        <Col
          className="bg-secondary-subtle text-white border border-primary-subtle rounded text-start"
          xs={12}
          md={5}
        >
          <div className="p-3 h-100">
            <p className="fw-bold">Result ID : {result.result_id}</p>

            <p>
              Please take note of this Result ID. You will need it to access
              your results in the future.
            </p>

            <p>
              You may also share this ID with your guidance advocate if you
              would like additional guidance{" "}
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
            <br></br>
            <Form onSubmit={handleSendEmail}>
              <div className="d-flex justify-content-center gap-2">
                <EmailAddress email={email} setEmail={setEmail} />

                <SendButton disabled={sendingEmail} />
              </div>

              {emailMessage && (
                <p className={`small mt-2 mb-0 text-${emailMessage.type}`}>
                  {emailMessage.text}
                </p>
              )}
            </Form>
          </div>
        </Col>
      </Row>
      <Row className={`px-md-5 px-2 ${hideOnMobileUniView}`}>
        <RiasecGraph results={result.riasec} />
      </Row>

      <Row className="d-flex justify-content-center align-items-stretch p-md-5 p-2 text-start h-90">
        <Col className={`h-100 ${showUniversities ? "d-none d-md-block" : ""}`}>
          <div className="mb-3 px-2">
            <h3>Programs</h3>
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
          md={8}
          className={`h-100 ${showUniversities ? "" : "d-none d-md-block"}`}
        >
          <Button
            variant="outline-primary"
            size="sm"
            className="d-md-none mb-3 border-0"
            onClick={handleBack}
          >
            ← Back to Programs
          </Button>
          <div className="d-flex justify-content-between align-items-center mb-3 px-2">
            <h3>Universities</h3>
            <UniversityFilter
              selectedLocation={selectedLocation}
              setSelectedLocation={setSelectedLocation}
              minTuition={minTuition}
              setMinTuition={setMinTuition}
              maxTuition={maxTuition}
              setMaxTuition={setMaxTuition}
            />
          </div>
          <div className="border m-2 h-100 overflow-auto scroll">
            {selectedProgram && (
              <UniversityResult
                program={selectedProgram}
                selectedLocation={selectedLocation}
                minTuition={minTuition}
                maxTuition={maxTuition}
              />
            )}
          </div>
        </Col>
      </Row>

      <div
        className={`d-flex flex-wrap justify-content-center align-items-center mt-5 text-white ${showUniversities ? "d-none d-md-flex" : ""}`}
      >
        <h6>
          <b>Disclaimer:</b> The information provided in this result is for
          informational purposes only and does not constitute a guarantee of
          admission or any other commitment by the universities.
        </h6>
        <RetakeButton handleRetakeAssessment={handleRetakeAssessment} />
      </div>
    </Container>
  );
}

export default ResultPage;
