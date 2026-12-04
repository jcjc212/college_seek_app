import { Col, Row, Button } from "react-bootstrap";
import Sprite3 from "../../assets/Sprite 3.png";

function HowPage({ targetRef, onSeekClick }) {
  return (
    <div
      className="mt-5 py-5 px-3 vh-100 d-flex align-items-center"
      ref={targetRef}
    >
      <Row className="align-items-center w-100 gap-4 gap-md-0">
        <Col className="d-flex align-items-center justify-content-center order-2 order-md-1">
          <div className="text-center mt-5" size="lg">
            <img
              src={Sprite3}
              alt="Sprite 3"
              width="400"
              className="img-fluid mb-3 bg-transparent"
            />
       
            <Button
              variant="brand"
              className="rounded p-3 border text-white"
              onClick={onSeekClick}
            >
              SEEK MY COLLEGE
            </Button>
          </div>
        </Col>
        <Col className="order-1 order-md-2">
          <div className="text-start text-white bg-black bg-opacity-50 p-5 rounded">
            <div>
              <h2>How does SEEK-APP work?</h2>
            </div>
            <div className="mt-2">
              <ol>
                <li>Enter the information being asked</li>
                <li>The website will evaluate your response</li>
                <li>
                  Ideal programs and universities will be presented to you
                </li>
              </ol>
            </div>
          </div>
        </Col>
      </Row>
    </div>
  );
}

export default HowPage;
