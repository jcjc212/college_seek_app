import React from 'react';
import { Form } from 'react-bootstrap';

function EmailAddress() {
  return (
    <div>
        <Form>
            <Form.Control
                type = "email"
                placeholder = "Email Address"
                className = "fs-6 fw-bold p-2 w-100 border border-secondary text-primary custom-placeholder"
            />
        </Form>
    </div>
  );
}

export default EmailAddress;
