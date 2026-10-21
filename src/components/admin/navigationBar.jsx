import { NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Container, Nav, Navbar, Button } from "react-bootstrap";
import "../../Admin.css";
import LogoutModal from "./LogoutModal";

function NavBar() {
  const [showLogout, setShowLogout] = useState(false);
  const navigate = useNavigate();

  return (
    <Container className="vh-100 side-bar py-4 px-3 bg-primary sticky-top">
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
    </Container>
  );
}

export default NavBar;
