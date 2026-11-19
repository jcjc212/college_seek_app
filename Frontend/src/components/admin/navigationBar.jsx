import { NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Container, Nav, Navbar, Button } from "react-bootstrap";
import "../../Admin.css";
import LogoutModal from "./LogoutModal";

function NavBar() {
  const [showLogout, setShowLogout] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const navigate = useNavigate();

  return (
    <Navbar
      collapseOnSelect
      expand="md"
      expanded={expanded}
      onToggle={setExpanded}
      className="admin-sidebar bg-primary text-start p-3"
    >
      <Container fluid className="h-100">
        <Navbar.Brand href="/admin/dashboard" className="fw-bold">
          SEEK-APP
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="responsive-navbar-nav" />
        <Navbar.Collapse id="responsive-navbar-nav">
          <div className="d-flex flex-column justify-content-between h-100 w-100 admin-nav-content">
            <Nav className="flex-column w-100 gap-2">
              <Nav.Link
                as={NavLink}
                to="/admin/dashboard"
                className="d-flex gap-2 admin-nav rounded fs-7"
                onClick={() => setExpanded(false)}
              >
                {" "}
                <i class="bi bi-house"></i>Dashboard
              </Nav.Link>
              <Nav.Link
                as={NavLink}
                to="/admin/submissions"
                className="d-flex gap-2 admin-nav rounded fs-7"
                onClick={() => setExpanded(false)}
              >
                {" "}
                <i class="bi bi-clipboard-check"></i>Results
              </Nav.Link>
              <Nav.Link
                as={NavLink}
                to="/admin/programs"
                className="d-flex gap-2 admin-nav rounded fs-7"
                onClick={() => setExpanded(false)}
              >
                {" "}
                <i class="bi bi-mortarboard"></i>Programs
              </Nav.Link>
              <Nav.Link
                as={NavLink}
                to="/admin/universities"
                className="d-flex gap-2 admin-nav rounded fs-7"
                onClick={() => setExpanded(false)}
              >
                {" "}
                <i class="bi bi-bank"></i>Universities
              </Nav.Link>
            </Nav>
            <Nav className="flex-column w-100 gap-2">
              <Nav.Link
                as={NavLink}
                to="/admin/profile"
                className="d-flex gap-2 admin-nav rounded fs-7"
                onClick={() => setExpanded(false)}
              >
                <i class="bi bi-person-circle"></i>Profile
              </Nav.Link>
              <Nav.Link
                onClick={() => {
                  setShowLogout(true);
                  setExpanded(false);
                }}
                className="d-flex gap-2 logout-nav fs-7"
              >
                <i class="bi bi-box-arrow-left"></i>Log out
              </Nav.Link>
            </Nav>
            <LogoutModal
              show={showLogout}
              handleClose={() => setShowLogout(false)}
              handleLogout={() => {
                setShowLogout(false);
                navigate("/admin/logIn");
              }}
            />
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
    /*<Container className="vh-100 side-bar py-4 px-3 bg-primary sticky-top">
      <div className="d-flex flex-column align-items-start gap-2 h-100 p-2">
        <div className="d-flex justify-content-between align-items-center w-100">
          <h6 className=" m-0 fw-bold text-white">SEEK-APP</h6>
          <Button className="p-1">
            {" "}
            <i class="bi bi-list fs-5"></i>{" "}
          </Button>
        </div>
        <Nav className="d-flex flex-column justify-content-between align-items-start p-0 h-100 w-100">
          <div className="w-100 d-flex flex-column gap-3 mt-2">
            <NavLink
              to="/admin/dashboard"
              className="text-white text-start d-flex gap-2 admin-nav p-2 rounded"
            >
              <i class="bi bi-house"></i>
              Dashboard
            </NavLink>
            <NavLink
              to="/admin/submissions"
              className="text-white text-start d-flex gap-2 admin-nav p-2 rounded"
            >
              <i class="bi bi-clipboard-check"></i>
              Results
            </NavLink>
            <NavLink
              to="/admin/programs"
              className="text-white text-start d-flex gap-2 admin-nav p-2 rounded"
            >
              <i class="bi bi-mortarboard"></i>
              Programs
            </NavLink>
            <NavLink
              to="/admin/universities"
              className="text-white text-start d-flex gap-2 admin-nav p-2 rounded"
            >
              <i class="bi bi-bank"></i>
              Universities
            </NavLink>
          </div>
          <div className="d-flex flex-column w-100 gap-2">
            <NavLink
              to="/admin/profile"
              className="text-white text-start d-flex gap-2 admin-nav p-2 rounded"
            >
              <i class="bi bi-person-circle"></i>
              Profile
            </NavLink>
            <NavLink
              onClick={() => setShowLogout(true)}
              className="text-white text-start mb-3 d-flex gap-2 p-2 rounded logout-nav"
            >
              <i class="bi bi-box-arrow-left"></i>
              Log out
            </NavLink>
          </div>
        </Nav>
        <LogoutModal
          show={showLogout}
          handleClose={() => setShowLogout(false)}
          handleLogout={() => {
            setShowLogout(false);
            navigate("/admin/logIn");
          }}
        />
      </div>
    </Container>*/
  );
}

export default NavBar;
