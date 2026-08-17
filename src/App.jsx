import React from 'react';
import './App.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import Button from 'react-bootstrap/Button';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import StudentLayout from './layouts/StudentLayout';
import AdminLayout from './layouts/AdminLayout';
import LogIn from './pages/admin/logIn';
import SubmissionsTable from './pages/admin/submissions';
import ProgramsTable from './pages/admin/programs';
import UniversitiesTable from './pages/admin/universities';
import LandingPage from './pages/student/landingPage';

function App() {
  return (
   <Router>
    <div className="App">
       <Routes>
          {/* Student section */}
          <Route path="/" element={<StudentLayout />}>
            <Route index element={<Navigate to="Home" replace />} />
            <Route path="Home" element={<LandingPage />} />
          </Route>

          {/* Admin section */}
          <Route path="/Admin" element={<AdminLayout />}>
            <Route path="/Admin/login" element={<LogIn />} />
            <Route index element={<Navigate to="submissions" replace />} />
            <Route path="submissions" element={<SubmissionsTable />} />
            <Route path="programs" element={<ProgramsTable />} />
            <Route path="universities" element={<UniversitiesTable />} />
            <Route path="logout" element={<Navigate to= "/LogIn" />} />
          </Route>

      </Routes>
    </div>
   </Router>
  );
}

export default App;
