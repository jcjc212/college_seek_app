import React from 'react';
import './App.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import Button from 'react-bootstrap/Button';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import StudentLayout from './layouts/StudentLayout';
import AdminLayout from './layouts/AdminLayout';
import LogIn from './pages/admin/login';
import AdminSubmissionsPage from './pages/admin/submissions';
import AdminProgramsPage from './pages/admin/programs';
import AdminUniversitiesPage from './pages/admin/universities';
import LandingPage from './pages/student/landingPage';
import ProgramsPage from './pages/student/programsPage';
import UniversitiesPage from './pages/student/universitiesPage';

function App() {
  return (
   <Router>
    <div className="App">
       <Routes>
          {/* Student section */}
          <Route path="/" element={<StudentLayout />}>
            <Route index element={<Navigate to="home" replace />} />
            <Route path="home" element={<LandingPage />} />
            <Route path="programs" element={<ProgramsPage />} />
            <Route path="universities" element={<UniversitiesPage />} />
          </Route>
          
          {/* Admin section */}
          <Route path="/Admin/login" element={<LogIn />} />
          <Route path="/Admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="submissions" replace />} />
            <Route path="submissions" element={<AdminSubmissionsPage />} />
            <Route path="programs" element={<AdminProgramsPage />} />
            <Route path="universities" element={<AdminUniversitiesPage />} />
            <Route path="logout" element={<Navigate to= "/LogIn" />} />
          </Route>

      </Routes>
    </div>
   </Router>
  );
}

export default App;
