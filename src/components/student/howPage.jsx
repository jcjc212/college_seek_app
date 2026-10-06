import { Col, Row, Button,} from 'react-bootstrap'

function HowPage({targetRef, onSeekClick}) {
    return (
        <div className = "mt-5 py-5 px-3 vh-100 d-flex align-items-center" ref = {targetRef}>
            <Row className = "align-items-center w-100">
                <Col className = "d-flex align-items-center justify-content-center">
                    <div className = "text-start">
                        <Button 
                            variant = "brand" 
                            className = "rounded p-3 border text-white" 
                            onClick={onSeekClick}>
                            SEEK MY COLLEGE
                        </Button>
                    </div>
                </Col>
                <Col>
                    <div className = "text-start text-white bg-black bg-opacity-50 p-5 rounded">
                        <div>
                            <h2>How does SEEK - APP work?</h2>
                        </div>
                        <div className = "mt-2">
                            <ol>
                                <li>Enter the information being asked</li>
                                <li>The website will evaluate your response</li>
                                <li>Ideal programs and universities will be presented to you</li>
                            </ol>
                        </div>
                    </div>
                </Col>
            </Row>
        </div>
    );
}

export default HowPage;
