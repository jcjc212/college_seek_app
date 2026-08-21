import { Button, Form, Container, Card } from "react-bootstrap";
import logo from '../../assets/logo.jpeg';
import "../../Admin.css";

function LogIn() {
  return (
    <Container
      fluid
      className="d-flex justify-content-center align-items-center min-vh-100 bg-primary"
    >
      
      <Card style={{ width: "400px" }}>
        <Card.Body>
        <div>
            <img src ={logo} alt ="SEEK-APP Logo" style={{width : "150px" }}/>
            <h4 className = "admin-title" >Admin Login</h4>
        </div>
          <Form>
            <Form.Group className="mb-3" controlId="formBasicEmail">
              <Form.Label>Email Address</Form.Label>
              <Form.Control type="email" placeholder="Email" />
            </Form.Group>

            <Form.Group className="mb-3" controlId="formBasicPassword">
              <Form.Label>Password </Form.Label>
              <Form.Control type="password" placeholder="Password" />
            </Form.Group>

            <Button variant="primary" type="submit" className = "w-100 text-light">
              Log in
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default LogIn;
