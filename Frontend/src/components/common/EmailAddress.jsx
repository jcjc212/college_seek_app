import React from 'react';
import { Form } from 'react-bootstrap';

function EmailAddress({ email, setEmail }) {
  return (
    <Form.Control
      type="email"
      value={email}
      onChange={(e) => setEmail(e.target.value)}
      placeholder="Email Address"
      className="fs-6 fw-bold p-2 w-100 border border-secondary text-primary custom-placeholder"
      required
    />
  );
}


export default EmailAddress;
