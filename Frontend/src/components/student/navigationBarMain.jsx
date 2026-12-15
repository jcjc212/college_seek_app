import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import seekAppLogo from '../../assets/logo.png';

function NavBarMain() {
  return (
    <Navbar expand="lg" className="custom-navbar py-0 border-bottom border-primary-subtle">
      <Container>
        <div className="d-flex align-items-center">
          <img
            src={seekAppLogo}
            alt="SEEK-APP Logo"
            className="navbar-logo"/>

          <Navbar.Brand as={Link} to="/"> 
            SEEK-APP
          </Navbar.Brand>
        </div>

        <Navbar.Toggle aria-controls="basic-navbar-nav" />

        <Navbar.Collapse id="basic-navbar-nav" className="justify-content-end">
          <Nav>
            <Nav.Link as={NavLink} to="/home">HOME</Nav.Link>
            <Nav.Link as={NavLink} to="/programs">PROGRAMS</Nav.Link>
            <Nav.Link as={NavLink} to="/universities">UNIVERSITIES</Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default NavBarMain;