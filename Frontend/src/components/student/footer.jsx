import React from "react";
import Image from "react-bootstrap/Image";
import logo from "../../assets/logo.png";

function FooterMain() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer-main">
      <div>
        <Image
          src={logo}
          alt="Seek App Logo"
          width={50}
          height={50}
          className="mb-2 main-logo"
        />
      </div>
      <div>
        <p className="mb-0">© {year} College Seek. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default FooterMain;
