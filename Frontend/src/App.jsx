import "./App.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider } from "./components/student/authContext";
import StudentLayout from "./layouts/StudentLayout";
import AdminLayout from "./layouts/AdminLayout";
import LogIn from "./pages/admin/login";
import ResetPassword from "./pages/admin/resetPassword";
import AdminSubmissionsPage from "./pages/admin/submissions";
import AdminProgramsPage from "./pages/admin/programs";
import AdminUniversitiesPage from "./pages/admin/universities";
import AdminModelPage from "./pages/admin/model";
import AdminAuditLogsPage from "./pages/admin/auditLogs";
import LandingPage from "./pages/student/landingPage";
import StudProgram from "./pages/student/programsPage";
import StudUniv from "./pages/student/universitiesPage";
import AssessmentPage from "./pages/student/AssessmentPage";
import ResultPage from "./pages/student/resultPage";
import ProfilePage from "./pages/admin/profile";
import DashboardPage from "./pages/admin/dashboard";
import SubResults from "./components/admin/SubResults";
import AdminUsersPage from "./pages/admin/users";
import LoginPage from "./pages/student/LoginPage";
import SignupPage from "./pages/student/SignupPage";
import RequireAuth from "./components/student/RequireAuth";
import StudentProfilePage from "./pages/student/ProfilePage";
import AdminAnalyticsPage from "./pages/admin/analytics";
import AdminStudentsPage from "./pages/admin/students";

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-wrapper">
          <div className="App app-content">
            <Routes>
              {/* Student section */}
              <Route path="/" element={<StudentLayout />}>
                <Route index element={<Navigate to="home" replace />} />
                <Route path="auth/login" element={<LoginPage />} />
                <Route path="auth/signup" element={<SignupPage />} />
                <Route
                  path="home"
                  element={
                    <RequireAuth>
                      <LandingPage />
                    </RequireAuth>
                  }
                />
                <Route path="programs" element={<StudProgram />} />
                <Route path="universities" element={<StudUniv />} />
                <Route
                  path="seek-my-college"
                  element={
                    <RequireAuth>
                      <AssessmentPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="results/:resultId"
                  element={
                    <RequireAuth>
                      <ResultPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="profile"
                  element={
                    <RequireAuth>
                      <StudentProfilePage />
                    </RequireAuth>
                  }
                />
              </Route>

              {/* Admin section */}
              <Route path="/admin/login" element={<LogIn />} />
              <Route
                path="/admin/reset-password/:uid/:token"
                element={<ResetPassword />}
              />
              <Route path="/admin" element={<AdminLayout />}>
                <Route path="users" element={<AdminUsersPage />} />
                <Route index element={<Navigate to="submissions" replace />} />
                <Route path="dashboard" element={<DashboardPage />} />
                <Route path="analytics" element={<AdminAnalyticsPage />} />
                <Route path="students" element={<AdminStudentsPage />} />
                <Route path="submissions" element={<AdminSubmissionsPage />} />
                <Route path="programs" element={<AdminProgramsPage />} />
                <Route
                  path="universities"
                  element={<AdminUniversitiesPage />}
                />
                <Route path="model" element={<AdminModelPage />} />
                <Route path="audit-logs" element={<AdminAuditLogsPage />} />
                <Route path="profile" element={<ProfilePage />} />
                <Route path="logout" element={<Navigate to="/admin/login" />} />
                <Route path="/admin/results/:id" element={<SubResults />} />
              </Route>
            </Routes>
          </div>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
