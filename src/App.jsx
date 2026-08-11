import './App.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import NavBar from './components/navigationBar';
import SubmissionsTable from './pages/admin/submissions';
import ProgramsTable from './pages/admin/programs'; 
import UniversitiesTable from './pages/admin/universities';
import LogOut from './pages/admin/logout';

function App() {
  return (
   <Router>
    <div className="App">
      <NavBar />
      <Routes>
        <Route path="/submissions" element={<SubmissionsTable />} />
        <Route path="/programs" element={<ProgramsTable />} />
        <Route path="/universities" element={<UniversitiesTable />} />
        <Route path="/logout" element={<LogOut />} />
        <Route path="/" element={<Navigate to="/submissions" />} />
      </Routes>
    </div>
   </Router>
  );
}

export default App;
