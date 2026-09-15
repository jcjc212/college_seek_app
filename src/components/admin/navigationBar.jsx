
import { Link, useNavigate } from "react-router-dom";
import {useState} from "react";
import { Container, Nav, Navbar } from "react-bootstrap"; 
import "../../Admin.css";
import LogoutModal from "./LogoutModal";

function NavBar() {
  const [showLogout, setShowLogout] = useState(false);
  const navigate = useNavigate();

  return (
  
    <Container className="bg-primary min-vh-100 side-bar p-0">
      <div className="d-flex flex-column align-items-start gap-3 h-100">
        <div className="d-flex flex-column gap-0 pt-3 ps-3">
          <h5 className="text-start fw-semibold ls-1text-white">
            SEEK-APP
          </h5>
          <h6 className="text-start fw-semibold ls-1 text-white">
           | Admin
          </h6>
        </div>
        <Nav className="d-flex flex-column justify-content-between align-items-start p-0 h-100 w-100">
          <div className = "w-100">
            <Nav.Link
              href ="#"
              className="text-white text-start d-flex gap-2"
              >
                <i class="bi bi-house"></i>
                Dashboard
              </Nav.Link>
            <Nav.Link
              href="/Admin/submissions"
              className="text-white text-start d-flex gap-2"
            >
              <i class="bi bi-clipboard-check"></i>
              Submissions
            </Nav.Link>
            <Nav.Link
              href="/Admin/programs"
              className="text-white text-start d-flex gap-2"
            >
              <i class="bi bi-mortarboard"></i>
              Programs
            </Nav.Link>
            <Nav.Link
              href="/Admin/universities"
              className="text-white text-start d-flex gap-2"
            >
              <i class="bi bi-bank"></i>
              Universities
            </Nav.Link>
          </div>
          <div className = "d-flex flex-column">
            <Nav.Link
            href="#"
            className="text-white text-start d-flex gap-2">
              <i class="bi bi-person-circle"></i>
              Profile
            </Nav.Link>
          <Nav.Link
            as="button"
  type="button"
            onClick={() => setShowLogout(true)}
            className="text-white text-start mb-3 d-flex gap-2"
          >
            <i class="bi bi-box-arrow-left"></i>
            Log out
          </Nav.Link>
          </div>
        </Nav>
        <LogoutModal
      show={showLogout}
      handleClose={() => setShowLogout(false)}
      handleLogout={() => {
        setShowLogout(false);
        navigate("/Admin/logIn");
      }}
    />
      </div>
  
    </Container>


  );
}

export default NavBar;
