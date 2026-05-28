import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ResumeList from './pages/ResumeList';
import ResumeUpload from './pages/ResumeUpload';
import ResumeDetail from './pages/ResumeDetail';
import TalentProfile from './pages/TalentProfile';
import PositionList from './pages/PositionList';
import PositionDetail from './pages/PositionDetail';
import MatchResult from './pages/MatchResult';
import SearchPage from './pages/SearchPage';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="resumes" element={<ResumeList />} />
          <Route path="resumes/upload" element={<ResumeUpload />} />
          <Route path="resumes/:id" element={<ResumeDetail />} />
          <Route path="talent/:id" element={<TalentProfile />} />
          <Route path="positions" element={<PositionList />} />
          <Route path="positions/:id" element={<PositionDetail />} />
          <Route path="match/:positionId" element={<MatchResult />} />
          <Route path="search" element={<SearchPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}
