import React from "react";
import "../../Student.css";
import { Col, Row, Button } from "react-bootstrap";
import { useState } from "react";
import Sprite2 from "../../assets/Sprite 2.png";

function WhatPage({ targetRef, onHowClick }) {
  return (
    <div
      className="px-3 py-5 min-vh-100 d-flex align-items-center justify-content-center"
      ref={targetRef}
    >
      <Row className="align-items-center w-100 gap-0">
        <Col sm={12} md={6} className="order-2 order-md-1">
          <div className="text-md-start text-center text-white p-5 text-primary rounded">
            <h2>What is SEEK-APP?</h2>
            <p className="mt-2">
              SEEK-APP helps you seek your ideal college by curating a list of
              five programs that best matches your interests and your
              background. The results are personalized based on your interests,
              location, financial capacity, SHS strand, and grades.
              <br></br>
              <br></br>Already have a program in mind? Check the list of
              universities that offers your chosen program with SEEK-APP.
              <br></br>
              <br></br>Seek an informed decision-planning for your college now!
            </p>
            <Button
              variant="brand"
              className="px-3 py-2 px-md-4 py-md-3 border text-white mt-5 rounded-pill"
              onClick={onHowClick}
            >
              HOW DOES IT WORK?
            </Button>
          </div>
        </Col>

        <Col
          xs={12}
          md={6}
          className="d-flex align-items-center justify-content-center order-1 order-md-2"
        >
          <div className="text-center mt-5 landing-sprite-2" size="lg">
            <img
              src={Sprite2}
              alt="Sprite 2"
              className="img-fluid mb-3 bg-transparent"
            />
          </div>
        </Col>
      </Row>
    </div>
  );
}

export default WhatPage;
