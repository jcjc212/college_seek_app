import React from 'react';

function FooterMain () {
    const year = new Date().getFullYear();
    
    return(
        <footer className="footer-main">
        <p className="mb-0">© {year} College Seek. All rights reserved.</p>
        </footer>
    );
}

export default FooterMain;