import { Outlet } from "react-router-dom";
import NavBarMain from "../components/student/navigationBarMain";
import PuzzleBackground from "../components/common/PuzzleBackground";
import FooterMain from "../components/student/footer";

function StudentLayout() {
  return (
    <div className="student-layout">
      <PuzzleBackground />

      <div className="student-content">
        <NavBarMain />
        <Outlet />
        <FooterMain/>
      </div>
    </div>
  );
}

export default StudentLayout;
