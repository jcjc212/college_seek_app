import '../../Student.css';
import { Row, Col, Button, Container, Form } from 'react-bootstrap'
import React, { useState } from 'react';
import EmailAddress from '../../components/common/EmailAddress';
import { SendButton } from '../../components/common/FormButton';
import ProgramResult from '../../components/student/programResult';
import UniversityResult from '../../components/student/universityResult';
import Filter from '../../components/common/Filter';

function ResultPage(){

     const [selectedProgram, setSelectedProgram] = useState(null);
     
    return (
        <Container>
            <Row className = "d-flex justify-content-center align-items-stretch p-3">
                <Col className = "bg-secondary-subtle text-white border border-primary-subtle m-3 rounded h-100 text-start">
                    <div className = "p-3">
                        <p>Result ID : </p>

                        <p>Please take note of this Result ID. You will need it to access your results in the future.</p>

                        <p>You may also share this ID with your guidance advocate if you would like additional guidance </p>
                    </div>
                </Col>

                <Col className = "bg-primary-subtle border border-secondary-subtle m-3 rounded h-100">
                    <div className = "p-3 text-center">
                        <p className="fw-bold fs-5 mb-1" >Receive a copy of your results</p>
                        <p className="text-muted small">Enter your email address to receive a copy of your results</p>
                        <br></br>
                        <div className="d-flex justify-content-center gap-2">
                            <EmailAddress></EmailAddress>
                            <SendButton></SendButton>
                        </div>
                    </div>
                </Col>
            </Row>

            <Row className = "d-flex justify-content-center align-items-stretch p-3 text-start">
                <Col>
                    <div className = "mb-3">
                        <h3>Programs</h3>
                    </div>
                    <div>
                        <ProgramResult onSelectProgram={setSelectedProgram} />
                    </div>
                </Col>
                <Col>
                    <div className = "d-flex justify-content-between align-items-center mb-1">
                        <h3>Universities</h3>
                        <Filter />
                    </div>
                    <div className = "border border-2 m-2">
                        {selectedProgram && <UniversityResult program={selectedProgram} />}
                    </div>
                </Col>
            </Row>
        </Container>
    );
}

export default ResultPage;