import { Container, Button } from "react-bootstrap";
import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import WhatPage from "../../components/student/whatPage";
import HowPage from "../../components/student/howPage";
import Sprite1 from "../../assets/Sprite 1_Ver2.png";
import ScrollReveal from "../../components/common/ScrollReveal";
import { useAuth } from "../../components/student/authContext";

const WAVE_PATH = `
  M0,80
  C120,100 180,105 300,65
  C430,20 490,25 600,65
  C740,115 850,140 990,95
  C1110,55 1190,0 1320,0
  C1370,0 1410,5 1440,5
  L1440,150
  L0,150
  Z
`;

// Wave that sits at the bottom of a band. `fill` = color of the NEXT band.
function WaveDivider({ fill }) {
  return (
    <div className="wave-divider" aria-hidden="true">
      <svg
        viewBox="0 0 1440 150"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d={WAVE_PATH} fill={fill} />
      </svg>
    </div>
  );
}

const CREAM = "#fdf6e3";
const TINT = "#e6e3be";
const bodyText = { color: "var(--color-brand-darker)" };

function LandingPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  const seekRef = useRef(null);
  const whatRef = useRef(null);
  const howRef = useRef(null);

  const assessmentLabel = user ? "Take Assessment" : "Log in to Start";

  const handleAssessmentClick = () => {
    navigate("/seek-my-college");
  };

  const handleProfileClick = () => {
    navigate("/profile");
  };

  const scrollSeek = () => {
    seekRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const scrollWhat = () => {
    whatRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const scrollHow = () => {
    howRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <main className="landing-page">
      {/* Hero Section */}
      <section className="landing-hero" ref={seekRef}>
        <Container className="landing-hero-content landing-hero-inner">
          <div className="row align-items-center g-4">
            {/* Mobile-only mascot above the title */}
            {!loading && !user && (
              <div className="col-12 d-flex d-lg-none justify-content-center mb-1">
                <img
                  src={Sprite1}
                  alt="SEEK-APP mascot"
                  className="img-fluid hero-sprite-xs"
                  onContextMenu={(e) => e.preventDefault()}
                  onDragStart={(e) => e.preventDefault()}
                />
              </div>
            )}

            <div className="col-lg-7 text-center text-lg-start">
              <ScrollReveal className="hero-heading text-center text-lg-start m-0">
                <h1 className="fw-bold text-primary-emphasis hero-display-title mb-2 mb-lg-3">
                  Seek Your
                  <br />
                  College
                </h1>
              </ScrollReveal>

              <p className="fst-italic fs-6 fs-lg-5 mb-4 hero-quote mx-auto mx-lg-0">
                Find the right program and university for you in Laguna.
              </p>

              {/* Always available: What is SEEK-APP? + Take Assessment (when logged out) */}
              <div className="d-flex flex-row flex-wrap justify-content-center justify-content-lg-start align-items-center gap-2 gap-sm-3">
                <Button
                  type="button"
                  variant="hero"
                  size="lg"
                  onClick={scrollWhat}
                  className="fs-6 fw-bold px-3 px-sm-4 py-2 py-sm-3"
                >
                  What is SEEK-APP?
                </Button>

                {!loading && !user && (
                  <Button
                    type="button"
                    variant="brand"
                    size="lg"
                    onClick={handleAssessmentClick}
                    className="fs-6 fw-bold px-4 px-sm-5 py-2 py-sm-3 text-white shadow-sm"
                  >
                    {assessmentLabel} &#8594;
                  </Button>
                )}
              </div>

              {!loading && !user && (
                <p className="small mt-3 mb-0 hero-quote mx-auto mx-lg-0">
                  A free student account lets you save your results.
                </p>
              )}
            </div>

            {/* Logged out: Sprite1 visual anchor on the right */}
            {!loading && !user && (
              <div className="col-lg-5 d-none d-lg-flex justify-content-center align-items-end">
                <img
                  src={Sprite1}
                  alt="SEEK-APP mascot"
                  className="img-fluid hero-sprite-mobile"
                  onContextMenu={(e) => e.preventDefault()}
                  onDragStart={(e) => e.preventDefault()}
                />
              </div>
            )}

            {/* Logged in: frosted panel with compact buttons */}
            {!loading && user && (
              <div className="col-lg-5">
                <div className="landing-account-panel p-4 p-md-5 rounded-4 text-center text-lg-start">
                  <div className="d-flex align-items-start justify-content-between gap-3 mb-2">
                    <div>
                      <div className="small text-uppercase fw-semibold mb-1">
                        Signed in
                      </div>
                      <h2 className="h4 fw-bold text-primary-emphasis mb-0">
                        {user.full_name || user.first_name || user.email}
                      </h2>
                    </div>

                    <div className="landing-profile-avatar flex-shrink-0">
                      <img
                        src={Sprite1}
                        alt="Student profile icon"
                        className="w-100 h-100 object-fit-contain"
                        onContextMenu={(e) => e.preventDefault()}
                        onDragStart={(e) => e.preventDefault()}
                      />
                    </div>
                  </div>

                  <p className="small mb-4">
                    Open your profile to view saved recommendations and past
                    assessment results.
                  </p>

                  <div className="d-grid gap-2">
                    <Button
                      type="button"
                      variant="brand"
                      onClick={handleProfileClick}
                      className="fw-semibold text-white py-2 w-100"
                    >
                      View Results &amp; Profile
                    </Button>
                    <Button
                      type="button"
                      variant="hero"
                      onClick={handleAssessmentClick}
                      className="fw-semibold py-2 w-100"
                    >
                      Take Assessment &#8594;
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </Container>

        <WaveDivider fill={CREAM} />
      </section>

      {/* Main Intro & Alternating Bands */}
      <div className="landing-intro">
        {/* Band 1: Light Cream */}
        <section
          className="landing-band band-cream pt-5"
          style={{ paddingBottom: "150px" }}
        >
          <Container>
            <div className="row align-items-center g-4 py-3">
              <div className="col-md-6 text-center text-md-start">
                <span className="badge rounded-pill text-bg-light border mb-2">
                  Programs &amp; Tracks
                </span>
                <h2 className="fw-bold text-primary-emphasis mb-2">
                  Compare courses by fit
                </h2>
                <p className="mb-3" style={bodyText}>
                  Browse Laguna degree programs and see how your strand grades
                  and RIASEC interests line up before you apply.
                </p>
                <Button
                  variant="outline-primary"
                  size="sm"
                  onClick={() => navigate("/programs")}
                >
                  Explore Programs &#8594;
                </Button>
              </div>
              <div className="col-md-6">
                <div className="p-4 rounded-4 border bg-white shadow-sm text-start">
                  <div className="d-flex justify-content-between small mb-2" style={bodyText}>
                    <span>Compatibility Preview</span>
                    <span className="fw-semibold text-success">
                      Matched to your interests &amp; grades
                    </span>
                  </div>
                  <div className="d-flex flex-wrap gap-2">
                    <span className="badge bg-light text-dark border">
                      BS Computer Science
                    </span>
                    <span className="badge bg-light text-dark border">
                      BS Information Systems
                    </span>
                    <span className="badge bg-light text-dark border">
                      BS Psychology
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Container>

          <WaveDivider fill={TINT} />
        </section>

        {/* Band 2: Darker Olive Tint */}
        <section
          className="landing-band band-tint pt-5"
          style={{ paddingBottom: "150px" }}
        >
          <Container>
            <div className="row align-items-center g-4 py-3 flex-md-row-reverse">
              <div className="col-md-6 text-center text-md-start">
                <span className="badge rounded-pill bg-white text-dark border mb-2">
                  Laguna Universities
                </span>
                <h2 className="fw-bold text-primary-emphasis mb-2">
                  Map campuses near you
                </h2>
                <p className="mb-3" style={bodyText}>
                  Check locations and program offerings across universities
                  in Laguna using the interactive map.
                </p>
                <Button
                  variant="outline-primary"
                  size="sm"
                  onClick={() => navigate("/universities")}
                >
                  View Universities &#8594;
                </Button>
              </div>
              <div className="col-md-6">
                <div className="p-4 rounded-4 border bg-white shadow-sm text-start">
                  <div className="small fw-semibold text-primary-emphasis mb-1">
                    Campus Map of Laguna
                  </div>
                  <p className="small mb-0" style={bodyText}>
                    Filter campuses by location and type, and see which
                    programs each school offers.
                  </p>
                </div>
              </div>
            </div>
          </Container>
          <WaveDivider fill={CREAM} />
        </section>

        {/* Band 3: Light Cream (WhatPage) */}
        <section className="landing-band band-cream" style={{ paddingBottom: "100px" }}>
          <WhatPage targetRef={whatRef} onHowClick={scrollHow} />
          <WaveDivider fill={TINT} />
        </section>

        {/* Band 4: Darker Olive Tint (HowPage) */}
        <section className="landing-band band-tint" style={{ paddingBottom: "100px" }}>
          <HowPage targetRef={howRef} onSeekClick={scrollSeek} />
          <WaveDivider fill={CREAM} />
        </section>

        {/* Band 5: Light Cream (CTA) */}
        <section className="landing-band band-cream py-5">
          <Container className="text-center">
            <div className="d-flex justify-content-center flex-wrap gap-2 mb-3">
              <span className="badge rounded-pill bg-white text-dark border px-3 py-2">
                Scan Your Report Card
              </span>
              <span className="badge rounded-pill bg-white text-dark border px-3 py-2">
                RIASEC + Grades
              </span>
              <span className="badge rounded-pill bg-white text-dark border px-3 py-2">
                Saved Results
              </span>
            </div>
            <h2 className="fw-bold text-primary-emphasis mb-2">
              Ready to narrow down your list?
            </h2>
            <p className="mx-auto mb-4" style={{ ...bodyText, maxWidth: 520 }}>
              Start a fresh assessment or jump back into your existing sections.
            </p>
            <div className="d-flex justify-content-center flex-wrap gap-2">
              <Button
                variant="brand"
                size="lg"
                className="text-white fw-bold px-4 rounded-pill"
                onClick={handleAssessmentClick}
              >
                {assessmentLabel} &#8594;
              </Button>
              <Button variant="link" onClick={scrollHow}>
                How it works
              </Button>
            </div>
          </Container>
        </section>
      </div>
    </main>
  );
}

export default LandingPage;