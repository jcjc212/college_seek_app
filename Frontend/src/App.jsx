import "./App.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import Button from "react-bootstrap/Button";
import { React, useEffect, useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import StudentLayout from "./layouts/StudentLayout";
import AdminLayout from "./layouts/AdminLayout";
import LogIn from "./pages/admin/login";
import AdminSubmissionsPage from "./pages/admin/submissions";
import AdminProgramsPage from "./pages/admin/programs";
import AdminUniversitiesPage from "./pages/admin/universities";
import LandingPage from "./pages/student/landingPage";
import StudProgram from "./pages/student/programsPage";
import StudUniv from "./pages/student/universitiesPage";
import AssessmentPage from "./pages/student/AssessmentPage";
import ResultPage from "./pages/student/resultPage";
import ProfilePage from "./pages/admin/profile";
import DashboardPage from "./pages/admin/dashboard";
import SubResults from "./components/admin/SubResults";

function App() {

  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch(`${import.meta.env.VITE_DJANGO_BASE_URL}/`)
      .then((response) => response.json())
      .then((data) => setMessage(data.message))
      .catch((error) => console.error("Error fetching data:", error));
  }, []);
    
  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Student section */}
          <Route path="/" element={<StudentLayout />}>
            <Route index element={<Navigate to="home" replace />} />
            <Route path="home" element={<LandingPage />} />
            <Route path="programs" element={<StudProgram />} />
            <Route path="universities" element={<StudUniv />} />
            <Route path="seek-my-college" element={<AssessmentPage />} />
            <Route path="results" element={<ResultPage />} />
          </Route>

          {/* Admin section */}
          <Route path="/admin/login" element={<LogIn />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="submissions" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="submissions" element={<AdminSubmissionsPage />} />
            <Route path="programs" element={<AdminProgramsPage />} />
            <Route path="universities" element={<AdminUniversitiesPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="logout" element={<Navigate to="/LogIn" />} />
            <Route path="/admin/results/:id" element={<SubResults />} />
          </Route>
        </Routes>

        <div>{message}</div>
      </div>
    </Router>
  );
}

export default App;
