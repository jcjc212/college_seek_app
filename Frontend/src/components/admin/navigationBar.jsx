import { NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Container, Nav, Navbar } from "react-bootstrap";
import "../../admin.css";
import LogoutModal from "./LogoutModal";
import { adminFetch, clearSession } from "../../utils/api";
import seekAppLogo from "../../assets/logo.png";

function NavBar() {
  const [showLogout, setShowLogout] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await adminFetch("/admin/logout/", { method: "POST" });
    } catch (error) {
      console.error("Logout request failed:", error);
    } finally {
      clearSession();
      navigate("/admin/login", { replace: true });
    }
  };

  return (
    <Navbar
      collapseOnSelect
      expand="md"
      expanded={expanded}
      onToggle={setExpanded}
      className="admin-sidebar bg-primary text-start p-3"
    >
      <Container fluid className="h-100">
        <Navbar.Brand
          as={NavLink}
          to="/admin/dashboard"
          className="fw-bold d-inline-flex align-items-center gap-1 m-0"
          onClick={() => setExpanded(false)}
        >
          <img
            src={seekAppLogo}
            alt="Seek-App logo"
            width="50"
            height="50"
            className="d-inline-block object-fit-contain flex-shrink-0"
          />
          <span className="fs-6">SEEK-APP</span>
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
                <i className="bi bi-house"></i>
                Dashboard
              </Nav.Link>

              <Nav.Link
                as={NavLink}
                to="/admin/analytics"
                className="d-flex gap-2 admin-nav rounded fs-7"
                onClick={() => setExpanded(false)}
              >
                <i className="bi bi-graph-up"></i>
                Analytics
              </Nav.Link>

              <Nav.Link
                as={NavLink}
                to="/admin/students"
                className="d-flex gap-2 admin-nav rounded fs-7"
                onClick={() => setExpanded(false)}
              >
                <i className="bi bi-person-lines-fill"></i>
                Students
              </Nav.Link>

              <Nav.Link
                as={NavLink}
                to="/admin/programs"
                className="d-flex gap-2 admin-nav rounded fs-7"
                onClick={() => setExpanded(false)}
              >
                <i className="bi bi-mortarboard"></i>
                Programs
              </Nav.Link>

              <Nav.Link
                as={NavLink}
                to="/admin/universities"
                className="d-flex gap-2 admin-nav rounded fs-7"
                onClick={() => setExpanded(false)}
              >
                <i className="bi bi-bank"></i>
                Universities
              </Nav.Link>
            </Nav>

            <Nav className="flex-column w-100 gap-2">
              <Nav.Link
                as={NavLink}
                to="/admin/model"
                className="d-flex gap-2 admin-nav rounded fs-7"
                onClick={() => setExpanded(false)}
              >
                <i className="bi bi-cpu"></i>
                Model
              </Nav.Link>
              <Nav.Link
                as={NavLink}
                to="/admin/users"
                className="d-flex gap-2 admin-nav rounded fs-7"
                onClick={() => setExpanded(false)}
              >
                <i className="bi bi-people"></i>
                Users
              </Nav.Link>
              <Nav.Link
                as={NavLink}
                to="/admin/profile"
                className="d-flex gap-2 admin-nav rounded fs-7"
                onClick={() => setExpanded(false)}
              >
                <i className="bi bi-person-circle"></i>
                Profile
              </Nav.Link>

              <Nav.Link
                as={NavLink}
                to="/admin/audit-logs"
                className="d-flex gap-2 admin-nav rounded fs-7"
                onClick={() => setExpanded(false)}
              >
                <i className="bi bi-journal-text"></i>
                Logs
              </Nav.Link>

              <Nav.Link
                onClick={() => {
                  setShowLogout(true);
                  setExpanded(false);
                }}
                className="d-flex gap-2 logout-nav fs-7"
              >
                <i className="bi bi-box-arrow-left"></i>
                Log out
              </Nav.Link>
            </Nav>

            <LogoutModal
              show={showLogout}
              handleClose={() => setShowLogout(false)}
              handleLogout={handleLogout}
            />
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default NavBar;
