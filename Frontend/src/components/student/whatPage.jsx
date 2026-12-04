import React from "react";
import "../../Student.css";
import { Col, Row, Button } from "react-bootstrap";
import { useState } from "react";
import Sprite2 from "../../assets/Sprite 2.png";

function WhatPage({ targetRef, onHowClick }) {
  return (
    <div
      className="mt-5 py-5 px-3 vh-100 d-flex align-items-center"
      ref={targetRef}
    >
      <Row className="align-items-center w-100 gap-4 gap-md-0">
        <Col sm={12} md={6}>
          <div className="text-start text-white bg-black bg-opacity-50 p-5 rounded">
            <h2>What is SEEK-APP?</h2>
            <p className="mt-2">
              SEEK-APP helps you seek your ideal college by curating a list of
              five programs that best matches your interests and your background.
              The results are personalized based on your interests, location,
              financial capacity, SHS strand, and grades.
              
              <br></br><br></br>Already have a program in mind? Check the list of
              universities that offers your chosen program with SEEK-APP.
              
              <br></br><br></br>Seek an informed decision-planning for your college now!
            </p>
          </div>
        </Col>

        <Col className="d-flex align-items-center justify-content-center">
          <div className="text-center mt-5" size="lg">
            <img
              src={Sprite2}
              alt="Sprite 2"
              width="400"
              className="img-fluid mb-3 bg-transparent"
            />
          
          <Button
            variant="brand"
            className="rounded p-3 border text-white"
            onClick={onHowClick}
          >
            HOW DOES IT WORK?
          </Button>
          </div>
        </Col>
      </Row>
    </div>
  );
}

export default WhatPage;
