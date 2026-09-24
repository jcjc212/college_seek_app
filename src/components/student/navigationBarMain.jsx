import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import seekAppLogo from '../../assets/seek_app_logo.png';

function NavBarMain() {
    const location = useLocation();
  return (
    <Navbar expand="lg" className="custom-navbar py-0">
      <Container>
        <Navbar.Brand href="#home">
          <img src={seekAppLogo} className="d-inline-block me-3 align-items-center" alt="SEEK-APP logo"/>
            SEEK-APP
          </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav" className="justify-content-end">
          <Nav>
            <Nav.Link href="/home">HOME</Nav.Link>
            <Nav.Link href="/programs">PROGRAMS</Nav.Link>
            <Nav.Link href="/universities">UNIVERSITIES</Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default NavBarMain;