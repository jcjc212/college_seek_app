import { Outlet } from "react-router-dom";
import NavBarMain from "../components/student/Main";

function StudentLayout() {
  return (
    <div className="student-layout bg-body-gradient">
      <NavBarMain />
      <Outlet />
    </div>
  );
}

export default StudentLayout;
