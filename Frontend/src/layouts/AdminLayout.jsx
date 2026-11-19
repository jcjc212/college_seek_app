import { Outlet } from "react-router-dom";
import NavBar from "../components/admin/NavigationBar";
import { Container } from "react-bootstrap";
function AdminLayout() {
  return (
    <>
      <NavBar />

      <main className="admin-layout p-md-0">
        <Container fluid>
          <Outlet />
        </Container>
      </main>
    </>
  );
}

export default AdminLayout;
