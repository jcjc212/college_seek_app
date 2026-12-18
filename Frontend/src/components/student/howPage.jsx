import { Col, Row, Button } from "react-bootstrap";
import Sprite3 from "../../assets/Sprite 3.png";
import "../../Student.css";
function HowPage({ targetRef, onSeekClick }) {
  return (
    <div
      className=" px-3 py-5 min-vh-100 d-flex align-items-center justify-content-center"
      ref={targetRef}
    >
      <Row className="align-items-center flex-column flex-md-row w-100 gap-0">
        <Col className="d-flex align-items-center justify-content-center order-1 order-md-2">
          <div className="text-center mt-5 landing-sprite-3" size="lg">
            <img
              src={Sprite3}
              alt="Sprite 3"
              className="img-fluid mb-3 bg-transparent"
              oncontextmenu="return false;"
              ondragstart="return false;"
            />
          </div>
        </Col>
        <Col className="order-2 order-md-1">
          <div className="text-md-start text-center text-primary  p-5 rounded">
            <div>
              <h2>How does SEEK-APP work?</h2>
            </div>
            <div className="mt-2 text-start">
              <ol>
                <li>
                  Enter your SHS academic information and answer the interest
                  assessment.
                </li>
                <li>
                  SEEK-APP analyzes your grades, SHS strand, and RIASEC interest
                  profile.
                </li>
                <li>
                  View your five recommended college programs and explore
                  universities that offer them.
                </li>
              </ol>

              <p className="text-muted small mt-3">
                Note: Recommendations are limited to 10 available college
                programs. University information currently covers institutions
                in Biñan, Santa Rosa, Cabuyao, and Calamba only.
              </p>
            </div>
            <Button
              variant="brand"
              className="px-3 py-2 px-md-4 py-md-3 border text-white mt-5 rounded-pill"
              onClick={onSeekClick}
            >
              SEEK MY COLLEGE
            </Button>
          </div>
        </Col>
      </Row>
    </div>
  );
}

export default HowPage;
