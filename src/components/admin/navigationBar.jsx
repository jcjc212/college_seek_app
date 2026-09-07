
import { Link, useLocation } from "react-router-dom";
import { Container, Nav, Navbar } from "react-bootstrap"; 
import "../../Admin.css";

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
            href="/Admin/logIn"
            className="text-white text-start mb-3 d-flex gap-2"
          >
            <i class="bi bi-box-arrow-left"></i>
            Log out
          </Nav.Link>
          </div>
        </Nav>
      </div>
    </Container>
  );
}

export default NavBar;
