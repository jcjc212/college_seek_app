import { Outlet } from "react-router-dom";
import NavBar from "../components/admin/NavigationBar";

function AdminLayout() {
  return (
    <div className="admin-layout d-flex">
      <NavBar />
      <Outlet />
    </div>
  );
}

export default AdminLayout;
