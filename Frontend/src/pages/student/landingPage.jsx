import { Row, Col, Button, Container, Form } from "react-bootstrap";
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import WhatPage from "../../components/student/whatPage";
import HowPage from "../../components/student/howPage";
import Sprite0a from "../../assets/Sprite 0 a.svg";
import Sprite0b from "../../assets/Sprite 0 b.svg";
import Sprite1 from "../../assets/Sprite 1.png";
import ScrollReveal from "../../components/common/ScrollReveal";
import Spinner from 'react-bootstrap/Spinner';

function LandingPage() {
  const navigate = useNavigate();
  const seekRef = useRef(null);
  const whatRef = useRef(null);
  const howRef = useRef(null);

  const handleClick = () => {
    navigate("/seek-my-college");
  };

  const [resultIdInput, setResultIdInput] = useState("");
  const [resultLookupError, setResultLookupError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

  const handleViewResults = async (e) => {
    e.preventDefault();
    const trimmed = resultIdInput.trim();
    if (!trimmed) {
      setResultLookupError("Please enter your Result ID.");
      return;
    }

    setResultLookupError("");
    setIsLoading(true);

    try {
      const res = await fetch(
        `${BASEURL}/results/${encodeURIComponent(trimmed)}/`,
      );

      if (res.status === 404 || res.status === 400) {
        setResultLookupError(
          "Result ID not found. Please check your ID and try again.",
        );
        return;
      }

      if (!res.ok) {
        throw new Error("Unable to verify Result ID.");
      }

      navigate(`/results/${encodeURIComponent(trimmed)}`);
    } catch {
      setResultLookupError(
        "Could not check your Result ID right now. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const ScrollSeek = () => {
    seekRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const ScrollWhat = () => {
    whatRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const ScrollHow = () => {
    howRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <main className="landing-page">
      <section className="landing-hero" ref={seekRef}>
        <Container className="landing-hero-content">
          <ScrollReveal className="hero-heading">
            <h1 className="fw-bold text-primary-emphasis display-3">
              Seek Your College
            </h1>

            <p className="fst-italic text-primary-emphasis mt-3 fs-6">
              Find the right program and university for you in Laguna.
            </p>
          </ScrollReveal>

          <div>
            <Row className="d-flex justify-content-center align-items-stretch m-1 p-md-5">
              <Col className="bg-white bg-opacity-50 p-5 border border-primary-subtle m-3 rounded landing-card">
                <div>
                  <Row className="g-2 text-start">
                    {" "}
                    <Col sm={12} md={6} lg={5}>
                      <div>
                        <svg
                          xmlns="../../assets/Sprite 0 a.svg"
                          width="120"
                          height="120"
                          viewBox="0 0 140 140"
                        >
                          <rect
                            x="4"
                            y="4"
                            width="110"
                            height="132"
                            rx="15"
                            fill="var(--color-brand-dark)"
                          />
                          <rect
                            x="20"
                            y="28"
                            width="80"
                            height="10"
                            rx="6"
                            fill="var(--color-white)"
                          />
                          <circle
                            cx="30"
                            cy="57"
                            r="6"
                            fill="var(--color-white)"
                          />
                          <rect
                            x="42"
                            y="52"
                            width="58"
                            height="10"
                            rx="6"
                            fill="var(--color-white)"
                          />
                          <circle
                            cx="30"
                            cy="81"
                            r="6"
                            fill="var(--color-white)"
                          />
                          <rect
                            x="42"
                            y="76"
                            width="58"
                            height="10"
                            rx="6"
                            fill="var(--color-white)"
                          />
                          <circle
                            cx="30"
                            cy="105"
                            r="6"
                            fill="var(--color-white)"
                          />
                          <rect
                            x="42"
                            y="100"
                            width="58"
                            height="10"
                            rx="6"
                            fill="var(--color-white)"
                          />
                        </svg>
                      </div>
                    </Col>
                    <Col>
                      <Row>
                        <p className="text-primary-emphasis fs-md-4 fs-5 text-start fw-bold pb-1">
                          Seek my College
                        </p>
                      </Row>
                      <Row>
                        <p className="text-primary-emphasis fs-6 text-start">
                          Answer an assessment to get personalized college
                          recommendations
                        </p>
                      </Row>
                    </Col>
                  </Row>

                  <br></br>

                  <Row className="align-items-end mt-2">
                    <Button
                      type="button"
                      variant="brand"
                      onClick={handleClick}
                      className="fs-6 fw-bold p-2 text-white"
                    >
                      {" "}
                      Take Assessment &#8594;
                    </Button>
                  </Row>
                </div>
              </Col>

              <Col className="bg-white bg-opacity-50 border border-primary-subtle rounded m-3 p-5 landing-card">
                <div>
                  <Row>
                    <Col sm={12} md={6} lg={5} className="text-start">
                      <div>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="140"
                          height="140"
                          viewBox="15 0 140 140"
                        >
                          <path
                            d="M28 8H80L112 40V116C112 122.6 106.6 128 100 128H28C21.4 128 16 122.6 16 116V20C16 13.4 21.4 8 28 8Z"
                            fill="var(--color-brand-dark)"
                          />
                          <path
                            d="M80 8L112 40H84C81.8 40 80 38.2 80 36V8Z"
                            fill="var(--color-white)"
                            fill-opacity="0.35"
                          />
                          <rect
                            x="30"
                            y="50"
                            width="65"
                            height="9"
                            rx="4.5"
                            fill="var(--color-white)"
                          />
                          <rect
                            x="30"
                            y="70"
                            width="65"
                            height="9"
                            rx="4.5"
                            fill="var(--color-white)"
                          />
                          <rect
                            x="30"
                            y="90"
                            width="65"
                            height="9"
                            rx="4.5"
                            fill="var(--color-white)"
                          />
                          <circle
                            cx="95"
                            cy="90"
                            r="29"
                            fill="none"
                            stroke="var(--color-white)"
                            stroke-width="9"
                          />
                          <circle
                            cx="95"
                            cy="90"
                            r="24"
                            fill="var(--color-white)"
                            stroke="var(--color-brand-dark)"
                            stroke-width="9"
                          />
                          <line
                            x1="112"
                            y1="110"
                            x2="120"
                            y2="122"
                            stroke="var(--color-brand-dark)"
                            stroke-width="10"
                            stroke-linecap="round"
                          />
                        </svg>
                      </div>
                    </Col>

                    <Col>
                      <Row>
                        <div>
                          <p className="text-primary-emphasis fs-md-4 fs-5 text-start fw-bold pb-1">
                            View my Results
                          </p>
                        </div>
                      </Row>
                      <Row>
                        <p className="text-primary-emphasis fs-6 text-start">
                          Already took the asssessment? <br></br>Enter your
                          Result ID to view result{" "}
                        </p>
                      </Row>
                    </Col>
                  </Row>

                  <br></br>

                  <form onSubmit={handleViewResults}>
                    <Row className="g-2 flex-nowrap align-items-end">
                      <Col xs={9} md={9}>
                        <Form.Control
                          type="text"
                          size="14"
                          value={resultIdInput}
                          isInvalid={Boolean(resultLookupError)}
                          onChange={(e) => {
                            setResultIdInput(e.target.value);
                            if (resultLookupError) setResultLookupError("");
                          }}
                          placeholder="Enter Result ID"
                          className="p-2 rounded border border-primary-subtle bg-white text-primary custom-placeholder"
                        />
                      </Col>
                      <Col xs={3} md={3}>
                        <Button
                          type="submit"
                          variant="brand"
                          disabled = {isLoading}
                          className="fs-6 fw-bold p-2 w-100 text-white"
                        >
                          {isLoading ? (
                            <>
                              <Spinner
                                as="span"
                                animation="border"
                                size="sm"
                                role="status"
                                aria-hidden="true"
                                className="me-2"
                              />
                            </>
                          ) : (
                            <i className="bi bi-search"></i>
                          )}
                        </Button>
                      </Col>
                    </Row>
                    {resultLookupError && (
                      <p className="text-danger small mt-2 mb-0 text-start">
                        {resultLookupError}
                      </p>
                    )}
                  </form>
                </div>
              </Col>
            </Row>
          </div>
        </Container>

        <div className="wave-divider">
          <svg
            viewBox="0 0 1440 150"
            preserveAspectRatio="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="
                M0,80
                C120,100 180,105 300,65
                C430,20 490,25 600,65
                C740,115 850,140 990,95
                C1110,55 1190,0 1320,0
                C1370,0 1410,5 1440,5
                L1440,150
                L0,150
                Z
              "
              fill="#fdf6e3"
            />
          </svg>
        </div>
      </section>

      <div className="landing-intro">
        <div className="d-none d-md-flex flex-column justify-content-center align-items-center px-3 py-5">
          <div className="text-center mt-5">
            <img
              src={Sprite1}
              alt="Sprite 1"
              className="img-fluid mb-3 bg-transparent landing-sprite-1"
              oncontextmenu="return false;"
              ondragstart="return false;"
            />
          </div>

          <div className="text-center">
            <Button
              variant="brand"
              className="rounded-pill px-3 py-2 px-md-4 py-md-3 border text-white"
              onClick={ScrollWhat}
            >
              WHAT IS SEEK-APP?
            </Button>
          </div>
        </div>

        <WhatPage targetRef={whatRef} onHowClick={ScrollHow} />
        <HowPage targetRef={howRef} onSeekClick={ScrollSeek} />
      </div>
    </main>
  );
}

export default LandingPage;
