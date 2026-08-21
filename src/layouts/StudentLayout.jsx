import { Outlet } from 'react-router-dom';
import NavBarMain from '../components/student/navigationBarMain';

function StudentLayout() {
  return (
    <div className="student-layout">
      <NavBarMain />
      <Outlet />
    </div>
  );
}

export default StudentLayout;