import React from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';

// Public Desktop Pages
import Home from './pages/Home';
import Register from './pages/Register';
import Login from './pages/Login';
import TypingTest from './pages/tests/TypingTest';
import BPOTest from './pages/tests/BPOTest';
import PersonalityTest from './pages/tests/PersonalityTest';
import CodingTest from './pages/tests/CodingTest';
import ApplicantDashboard from './pages/Dashboard';
import Header from './components/Header';
import Footer from './components/Footer';
import ThemeToggle from './components/ThemeToggle';

// Admin Pages
import AdminLayout from './pages/Admin/Layout';
import Dashboard from './pages/Admin/Dashboard';
import Applicants from './pages/Admin/Applicants';
import MockCallEvaluation from './pages/Admin/MockCallEvaluation';
import TypingResults from './pages/Admin/TypingResults';
import BPOResults from './pages/Admin/BPOResults';
import PersonalityResults from './pages/Admin/PersonalityResults';
import CodingResults from './pages/Admin/CodingResults';
import SystemQRCode from './pages/Admin/SystemQRCode';

import { getApplicantSession } from './utils/auth';

const RequireAdmin = ({ children }) => {
  const token = localStorage.getItem('adminToken');
  return token ? children : <Navigate to="/login" replace />;
};

const RequireApplicant = ({ children }) => {
  const session = getApplicantSession();
  return session ? children : <Navigate to="/register" replace />;
};

const RequireAgentTest = ({ children }) => {
  const session = getApplicantSession();
  if (!session) return <Navigate to="/register" replace />;
  const isWebDeveloper = session.position?.toLowerCase().includes('web') || session.position?.toLowerCase().includes('developer');
  if (isWebDeveloper) return <Navigate to="/dashboard" replace />;
  return children;
};

const RequireWebDevTest = ({ children }) => {
  const session = getApplicantSession();
  if (!session) return <Navigate to="/register" replace />;
  const isWebDeveloper = session.position?.toLowerCase().includes('web') || session.position?.toLowerCase().includes('developer');
  if (!isWebDeveloper) return <Navigate to="/dashboard" replace />;
  return children;
};

function App() {
  const location = useLocation();
  const isAdminRoute = location.pathname.toLowerCase().startsWith('/admin');

  const currentPath = location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
  const isAuthRoute = currentPath === '/login' || currentPath === '/register';

  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="app-shell">
      {!isAdminRoute && !isAuthRoute && <Header />}
      
      <main className="app-main">
        <Routes>
          {/* Public Desktop Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<RequireApplicant><ApplicantDashboard /></RequireApplicant>} />
          <Route path="/typing" element={<RequireAgentTest><TypingTest /></RequireAgentTest>} />
          <Route path="/bpo" element={<RequireAgentTest><BPOTest /></RequireAgentTest>} />
          <Route path="/personality" element={<RequireAgentTest><PersonalityTest /></RequireAgentTest>} />
          <Route path="/coding" element={<RequireWebDevTest><CodingTest /></RequireWebDevTest>} />

          {/* Admin Routes */}
          <Route path="/admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
            <Route index element={<Dashboard />} />
            <Route path="applicants" element={<Applicants />} />
            <Route path="mock-call" element={<MockCallEvaluation />} />
            <Route path="typing" element={<TypingResults />} />
            <Route path="bpo" element={<BPOResults />} />
            <Route path="personality" element={<PersonalityResults />} />
            <Route path="coding" element={<CodingResults />} />
            <Route path="qr-code" element={<SystemQRCode />} />
          </Route>

          {/* Catch-all fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {!isAdminRoute && !isAuthRoute && <Footer />}
      {!isAdminRoute && <ThemeToggle variant="floating" />}
    </div>
  );
}

export default App;
