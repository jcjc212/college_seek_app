import { Row, Col, Container, Button, Alert } from "react-bootstrap";
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { RetakeButton } from "../../components/common/seekappButton";
import ProgramResult from "../../components/student/programResult";
import UniversityResult from "../../components/student/universityResult";
import UniversityFilter from "../../components/common/UniversityFilter";
import { RiasecGraph } from "../../components/common/RiasecInfo";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { clearAssessmentDraft } from "../../components/student/assessmentDraft";

const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

function ResultPage() {
  const navigate = useNavigate();
  const { resultId } = useParams();
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState([]);
  const [selectedType, setSelectedType] = useState([]);
  const [showUniversities, setShowUniversities] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [mapMode, setMapMode] = useState(false);
  const [fromCache, setFromCache] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [downloading, setDownloading] = useState(false);

  const cacheKey = `seekapp_result_${resultId}`;

  useEffect(() => {
    const goOnline = () => setIsOffline(false);
    const goOffline = () => setIsOffline(true);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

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
    setFromCache(false);

    const readCache = () => {
      try {
        const raw = localStorage.getItem(cacheKey);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    };

    const saveCache = (data) => {
      try {
        localStorage.setItem(cacheKey, JSON.stringify(data));
      } catch {
        // storage full or blocked - ignore
      }
    };

    const fetchResult = async () => {
      try {
        const response = await fetch(`${BASEURL}/results/${resultId}/`);

        if (!response.ok) {
          throw new Error(
            `Unable to load your results (error ${response.status}).`,
          );
        }

        const contentType = response.headers.get("content-type");
        if (!contentType?.includes("application/json")) {
          throw new Error("The server returned an invalid response.");
        }

        const data = await response.json();
        setResult(data);
        saveCache(data);
      } catch (err) {
        console.error("Failed to fetch result:", err);
        const cached = readCache();
        if (cached) {
          setResult(cached);
          setFromCache(true);
        } else {
          setError(
            !navigator.onLine || err.message === "Failed to fetch"
              ? new Error(
                  "You're offline, and this result isn't saved on this device yet. Open it once while online to use it offline.",
                )
              : err,
          );
        }
      }
    };

    fetchResult();
  }, [resultId, cacheKey]);

  const handleDownloadPdf = async () => {
    setDownloading(true);
    try {
      const res = await fetch(`${BASEURL}/results/${resultId}/pdf/`);
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "College_Seek_Results.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      alert(
        "Couldn't download the PDF. Please check your connection and try again.",
      );
    } finally {
      setDownloading(false);
    }
  };

  const handleRetakeAssessment = () => {
    clearAssessmentDraft();
    navigate("/seek-my-college");
  };

  if (error) return <p className="text-center text-danger p-4">{error.message}</p>;

  if (!result)
    return <LoadingSpinner message="Loading results..." fullScreen={false} />;

  return (
    <Container className="min-vh-100 pb-5">
      {(fromCache || isOffline) && (
        <Row className="justify-content-center pt-3 px-md-5 px-4">
          <Col xs={12}>
            <Alert variant="warning" className="mb-0 small text-start">
              <i className="bi bi-wifi-off me-2" />
              You're viewing a saved copy of your results. Program lists and
              the map may be limited until you're back online.
            </Alert>
          </Col>
        </Row>
      )}

      <Row className={`px-md-5 px-4 pt-3 ${hideOnMobileUniView}`}>
        <Col xs={12}>
          <div className="bg-primary-subtle border border-primary-subtle rounded p-3 d-flex flex-wrap align-items-center justify-content-between gap-3 text-start">
            <div>
              <p className="fw-bold text-primary mb-1">
                <i className="bi bi-download me-2" />
                Save your results on your device
              </p>
              <p className="small text-primary mb-0">
                Tap <b>Download PDF</b> to keep a copy of your results. You can
                open it anytime, even without internet. Look for the file in
                your phone's <b>Downloads</b> folder or your browser's download
                list.
              </p>
            </div>
            <Button
              variant="brand"
              className="fw-semibold px-4"
              onClick={handleDownloadPdf}
              disabled={downloading || isOffline}
            >
              {downloading ? "Preparing..." : "Download PDF"}
            </Button>
          </div>
        </Col>
      </Row>

      <Row className={`px-md-5 px-2 pt-3 ${hideOnMobileUniView}`}>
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