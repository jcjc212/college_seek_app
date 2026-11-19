import { Button, Row, Col } from "react-bootstrap";
import EditProfile from "./EditProfile";
import { useState } from "react";
import { profileInformation } from "../../mockData";

function ViewProfile({ adminProfile, setIsEditing }) {
  return (
    <>
      <Row>
        <div className="d-flex flex-row justify-content-between align-items-center">
          <span className="fs-6 fw-bold text-primary">
            Personal Information
          </span>
          <Button
            variant="transparent"
            onClick={() => setIsEditing(true)}
            className="table-btn border-0"
          >
            <i className="bi bi-pencil-fill"></i>
          </Button>
        </div>
      </Row>
      <hr className="my-2 divider-light" />

      <div className="d-flex flex-column gap-4 fs-7 text-start p-2">
        <Row>
          <Col xs={12} md={4} className="fw-bold">
            {" "}
            Name{" "}
          </Col>
          <Col> {adminProfile.fullName} </Col>
        </Row>

        <Row>
          <Col xs={12} md={4} className="fw-bold">
            {" "}
            Email Address{" "}
          </Col>
          <Col> {adminProfile.email} </Col>
        </Row>
        <Row>
          <Col xs={12} md={4} className="fw-bold">
            {" "}
            Role{" "}
          </Col>
          <Col> {adminProfile.role} </Col>
        </Row>
      </div>
      <div className="d-flex justify-content-end"></div>
    </>
  );
}

export default ViewProfile;
