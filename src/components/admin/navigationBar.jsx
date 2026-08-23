import React from "react";
import { Link, useLocation } from "react-router-dom";
import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import "../../admin.css";

function NavBar() {
  const location = useLocation();

  return (
    /*<Navbar expand="lg" className="custom-navbar py-0">
      <Container>
        <Navbar.Brand href="#home">SEEK-APP | Admin</Navbar.Brand>
            <Navbar.Toggle aria-controls="basic-navbar-nav" />
            <Navbar.Collapse id="basic-navbar-nav" className="justify-content-end">
              <Nav>
                <Nav.Link href = "/Admin/submissions">SUBMISSIONS</Nav.Link>
                <Nav.Link href = "/Admin/programs">PROGRAMS</Nav.Link>
                <Nav.Link href = "/Admin/universities">UNIVERSITIES</Nav.Link>
                <Nav.Link href = "/Admin/logIn">LOGOUT</Nav.Link>
              </Nav>
            </Navbar.Collapse>
      </Container>
    </Navbar> */

    <Container className="bg-primary w-auto min-vh-100 side-bar p-0">
      <div className="d-flex flex-column align-items-start gap-3 h-100">
        <div className="d-flex flex-column gap-0 w-100">
          <h5 className="text-start p-3 admin-title text-white">
            SEEK-APP | Admin
          </h5>
        </div>
        <Nav className="d-flex flex-column justify-content-between align-items-start w-100 p-0 h-100">
          <div>
            <Nav.Link
              href="/Admin/submissions"
              className="text-white text-start d-flex gap-2 w-100"
            >
              <i class="bi bi-file-text"></i>
              Submissions
            </Nav.Link>
            <Nav.Link
              href="/Admin/programs"
              className="text-white text-start d-flex gap-2 w-100"
            >
              <i class="bi bi-book"></i>
              Programs
            </Nav.Link>
            <Nav.Link
              href="/Admin/universities"
              className="text-white text-start d-flex gap-2 w-100"
            >
              <i class="bi bi-bank"></i>
              Universities
            </Nav.Link>
          </div>
          <Nav.Link
            href="/Admin/logIn"
            className="text-white text-start w-100 mb-3 d-flex gap-2"
          >
            <i class="bi bi-box-arrow-left"></i>
            Log out
          </Nav.Link>
        </Nav>
      </div>
    </Container>
  );
}

export default NavBar;
