import React from 'react';
import './App.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import Button from 'react-bootstrap/Button';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import StudentLayout from './layouts/StudentLayout';
import AdminLayout from './layouts/AdminLayout';
import LogIn from './pages/admin/LogIn';
import SubmissionsPage from './pages/admin/submissions';
import ProgramsPage from './pages/admin/programs';
import UniversitiesPage from './pages/admin/universities';
import LandingPage from './pages/student/landingPage';
import StudProgram from './pages/student/programsPage';
import StudUniv from './pages/student/universitiesPage';
import AssessmentPage from './pages/student/AssessmentPage';
import ResultPage from './pages/student/resultPage'

function App() {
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
          <Route path="/Admin" element={<AdminLayout />}>
            <Route path="/Admin/login" element={<LogIn />} />
            <Route index element={<Navigate to="submissions" replace />} />
            <Route path="submissions" element={<SubmissionsPage />} />
            <Route path="programs" element={<ProgramsPage />} />
            <Route path="universities" element={<UniversitiesPage />} />
            <Route path="logout" element={<Navigate to= "/LogIn" />} />
          </Route>

      </Routes>
    </div>
   </Router>
  );
}

export default App;
