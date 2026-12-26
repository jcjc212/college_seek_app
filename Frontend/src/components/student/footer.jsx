import React from "react";
import Container from "react-bootstrap/Container";
import Image from "react-bootstrap/Image";
import { Link } from "react-router-dom";
import logo from "../../assets/logo.png";
import { useAuth } from "../../components/student/authContext";

function FooterMain() {
  const year = new Date().getFullYear();
  const { user } = useAuth();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="footer-main py-4 text-white">
      <Container>
        <div className="row align-items-center g-3 pb-3 mb-3 border-bottom border-light border-opacity-25 text-center text-md-start">
          <div className="col-md-6">
            <h3 className="h6 fw-bold mb-1">Get in touch</h3>
            <p className="small mb-1 opacity-75">
              Questions about program data, account recovery, or campus listings?
            </p>
            <div className="small">
              <span className="opacity-75">Support: </span>
              <a
                href="mailto:pupseekapp@gmail.com"
                className="text-white text-decoration-underline"
              >
                pupseekapp@gmail.com
              </a>
            </div>
          </div>

          <div className="col-md-6 d-flex flex-wrap justify-content-center justify-content-md-end align-items-center gap-3 small">
            <button
              type="button"
              onClick={scrollToTop}
              className="btn btn-link p-0 text-white text-decoration-none"
            >
              Back to top &#8593;
            </button>
            {!user && (
              <Link
                to="/auth/login"
                className="text-white text-decoration-none"
              >
                Student Log in
              </Link>
            )}
          </div>
        </div>

        <div className="d-flex flex-column flex-sm-row align-items-center justify-content-center gap-2">
          <Image
            src={logo}
            alt="Seek App Logo"
            width={40}
            height={40}
            className="main-logo"
          />
          <p className="mb-0 small">
            © {year} College Seek. All rights reserved.
          </p>
        </div>
      </Container>
    </footer>
  );
}

export default FooterMain;