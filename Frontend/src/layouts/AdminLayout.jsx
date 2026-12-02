import { Navigate, Outlet } from "react-router-dom";
import { getToken } from "../utils/api";
import NavBar from "../components/admin/navigationBar";
import { Container } from "react-bootstrap";

function AdminLayout() {
  if (!getToken()) return <Navigate to="/admin/login" replace />;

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
