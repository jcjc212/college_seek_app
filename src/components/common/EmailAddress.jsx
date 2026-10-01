import React from 'react';
import { Form } from 'react-bootstrap';

function EmailAddress() {
  return (
    <div>
        <Form>
            <Form.Control
                type = "email"
                placeholder = "Email Adress"
                className = "fs-6 fw-bold p-2 w-100 border border-secondary"
            />
        </Form>
    </div>
  );
}

export default EmailAddress;
