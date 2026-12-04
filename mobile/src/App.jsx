import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import MobileLayout from './layouts/MobileLayout';
import MobileHome from './pages/MobileHome';
import MobileRegister from './pages/MobileRegister';
import MobileLogin from './pages/MobileLogin';
import MobileDashboard from './pages/MobileDashboard';
import MobileTypingTest from './pages/MobileTypingTest';
import MobileBPOTest from './pages/MobileBPOTest';
import MobilePersonalityTest from './pages/MobilePersonalityTest';

const RequireMobileApplicant = ({ children, redirectPath = '/register' }) => {
  const applicantId = localStorage.getItem('applicant_id');
  const applicantName = localStorage.getItem('applicant_name');
  const isValid = Boolean(
    applicantId && 
    applicantName && 
    applicantId !== 'undefined' && 
    applicantId !== 'null' && 
    applicantId !== '0' &&
    applicantName !== 'undefined' &&
    applicantName !== 'null'
  );

  if (!isValid) {
    if (applicantId !== null || applicantName !== null) {
      localStorage.removeItem('applicant_id');
      localStorage.removeItem('applicant_name');
    }
    return <Navigate to={redirectPath} replace />;
  }
  return children;
};

export default function App() {
  return (
    <Routes>
      {/* Root domain routes (e.g. localhost:5174/ or m.domain.com/) */}
      <Route path="/" element={<MobileLayout />}>
        <Route index element={<MobileHome />} />
        <Route path="register" element={<MobileRegister />} />
        <Route path="login" element={<MobileLogin />} />
        <Route path="dashboard" element={<RequireMobileApplicant redirectPath="/register"><MobileDashboard /></RequireMobileApplicant>} />
        <Route path="typing" element={<RequireMobileApplicant redirectPath="/register"><MobileTypingTest /></RequireMobileApplicant>} />
        <Route path="bpo" element={<RequireMobileApplicant redirectPath="/register"><MobileBPOTest /></RequireMobileApplicant>} />
        <Route path="personality" element={<RequireMobileApplicant redirectPath="/register"><MobilePersonalityTest /></RequireMobileApplicant>} />
      </Route>

      {/* Subpath routes (e.g. domain.com/mobile/ or reverse proxy) */}
      <Route path="/mobile" element={<MobileLayout />}>
        <Route index element={<MobileHome />} />
        <Route path="register" element={<MobileRegister />} />
        <Route path="login" element={<MobileLogin />} />
        <Route path="dashboard" element={<RequireMobileApplicant redirectPath="/mobile/register"><MobileDashboard /></RequireMobileApplicant>} />
        <Route path="typing" element={<RequireMobileApplicant redirectPath="/mobile/register"><MobileTypingTest /></RequireMobileApplicant>} />
        <Route path="bpo" element={<RequireMobileApplicant redirectPath="/mobile/register"><MobileBPOTest /></RequireMobileApplicant>} />
        <Route path="personality" element={<RequireMobileApplicant redirectPath="/mobile/register"><MobilePersonalityTest /></RequireMobileApplicant>} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
