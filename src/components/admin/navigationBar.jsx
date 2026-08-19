import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import '../../App.css';

function NavBar() {
  const location = useLocation();

  return (
    <Navbar expand="lg" className="custom-navbar py-0">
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
    </Navbar>
  );
}


export default NavBar;