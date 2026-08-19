import React from "react";
import { Button, Form, Container, Card } from "react-bootstrap";

function LogIn() {
  return (
    <Container>
      <Card>
        <Card.Body>
          <Form>
            <Form.Group className="mb-3" controlId="formBasicEmail">
              <Form.Label>Email Address</Form.Label>
              <Form.Control type="email" placeholder="Enter email" />
            </Form.Group>

            <Form.Group className="mb-3" controlId="formBasicPassword">
              <Form.Label>Password</Form.Label>
              <Form.Control type="password" placeholder="Password" />
            </Form.Group>
          </Form>

          <Button variant="primary" type="submit">
            Log in
          </Button>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default LogIn;
