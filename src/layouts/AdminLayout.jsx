import { Outlet } from 'react-router-dom';
import NavBar from '../components/navigationBar';

function AdminLayout() {
  return (
    <div className="admin-layout">
      <NavBar />
      <Outlet />
    </div>
  );
}

export default AdminLayout;