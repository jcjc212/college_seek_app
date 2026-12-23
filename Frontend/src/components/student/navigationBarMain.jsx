import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import NavDropdown from 'react-bootstrap/NavDropdown';
import Button from 'react-bootstrap/Button';
import seekAppLogo from '../../assets/logo.png';
import { useAuth } from '../../components/student/authContext';

function NavBarMain() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/auth/login', { replace: true });
  };

  return (
    <Navbar
      expand="lg"
      collapseOnSelect
      className="custom-navbar py-0 border-bottom border-primary-subtle"
    >
      <Container>
        <div className="d-flex align-items-center">
          <img
            src={seekAppLogo}
            alt="SEEK-APP Logo"
            className="navbar-logo"
          />

          <Navbar.Brand as={Link} to="/">
            SEEK-APP
          </Navbar.Brand>
        </div>

        <Navbar.Toggle aria-controls="basic-navbar-nav" />

        <Navbar.Collapse id="basic-navbar-nav" className="justify-content-end">
          <Nav className="align-items-lg-center gap-lg-2">
            <Nav.Link as={NavLink} to="/home">HOME</Nav.Link>
            <Nav.Link as={NavLink} to="/programs">PROGRAMS</Nav.Link>
            <Nav.Link as={NavLink} to="/universities">UNIVERSITIES</Nav.Link>

            {user ? (
              <NavDropdown
                align="end"
                id="student-profile-dropdown"
                className="ms-lg-2"
                title={
                  <span className="d-inline-flex align-items-center gap-1">
                    <i className="bi bi-person-circle" />
                    <span>{user.first_name || 'Profile'}</span>
                  </span>
                }
              >
                <NavDropdown.ItemText className="small text-muted">
                  {user.email}
                </NavDropdown.ItemText>
                <NavDropdown.Divider />
                <NavDropdown.Item as={Link} to="/profile">
                  <i className="bi bi-person me-2" />
                  My Profile
                </NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/seek-my-college">
                  <i className="bi bi-compass me-2" />
                  New Assessment
                </NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item onClick={handleLogout} className="text-danger">
                  <i className="bi bi-box-arrow-right me-2" />
                  Log out
                </NavDropdown.Item>
              </NavDropdown>
            ) : (
              <div className="d-flex align-items-center gap-2 ms-lg-2 my-2 my-lg-0">
                <Button
                  as={Link}
                  to="/auth/login"
                  variant="outline-primary"
                  size="sm"
                >
                  Log in
                </Button>
                <Button
                  as={Link}
                  to="/auth/signup"
                  variant="brand"
                  size="sm"
                  className="text-white fw-semibold"
                >
                  Sign up
                </Button>
              </div>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default NavBarMain;