import React from "react";
import "../../Student.css";
import { Col, Row, Button } from "react-bootstrap";
import { useState } from "react";
import Sprite2 from "../../assets/Sprite 2.png";
import "../../Student.css";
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
              SEEK-APP helps you discover college programs that align with your
              interests and academic background. Using your SHS grades, strand,
              and RIASEC interest profile, it generates a personalized list of
              five recommended programs to help guide your college journey.
              <br></br>
              <br></br>Already have a program in mind? Explore the list of
              universities that offer your chosen program, along with essential
              information to help you compare your options
              <br></br>
              <br></br>Make informed decisions and take the next step toward
              your future with SEEK-APP!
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
              oncontextmenu="return false;"
              ondragstart="return false;"
            />
          </div>
        </Col>
      </Row>
    </div>
  );
}

export default WhatPage;
