import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Sparkles, Sun, Moon, User, LogOut, ArrowLeft } from 'lucide-react';

export default function MobileHeader({ title, showBack = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const applicantName = localStorage.getItem('applicant_name');
  const applicantId = localStorage.getItem('applicant_id');

  const isSubpath = location.pathname.startsWith('/mobile');
  const prefix = isSubpath ? '/mobile' : '';

  const [isDarkMode, setIsDarkMode] = React.useState(() => {
    return localStorage.getItem('theme') !== 'light';
  });

  const toggleTheme = () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);
    localStorage.setItem('theme', newTheme ? 'dark' : 'light');
    if (newTheme) {
      document.documentElement.classList.remove('light-mode');
    } else {
      document.documentElement.classList.add('light-mode');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('applicant_id');
    localStorage.removeItem('applicant_name');
    navigate(prefix ? `${prefix}/login` : '/login');
  };

  return (
    <header className="mobile-header">
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {showBack ? (
          <button
            onClick={() => navigate(-1)}
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              border: 'none',
              borderRadius: '10px',
              padding: '7px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'inherit',
              cursor: 'pointer'
            }}
          >
            <ArrowLeft size={18} />
          </button>
        ) : (
          <Link to={prefix ? prefix : '/'} style={{ display: 'flex', alignItems: 'center', gap: '9px', textDecoration: 'none', color: 'inherit' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '10px',
              overflow: 'hidden',
              boxShadow: '0 2px 10px rgba(59, 130, 246, 0.35)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              flexShrink: 0
            }}>
              <img src="/img/logo.jpg" alt="HireImpact Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div>
              <div style={{ fontSize: '0.92rem', fontWeight: 800, letterSpacing: '-0.2px', lineHeight: 1.1 }}>
                Hire<span style={{ color: '#EF4444' }}>Impact</span>
              </div>
              <div style={{ fontSize: '0.66rem', color: '#60A5FA', fontWeight: 700, letterSpacing: '0.04em' }}>
                MOBILE PORTAL
              </div>
            </div>
          </Link>
        )}

        {title && (
          <div style={{ fontSize: '0.92rem', fontWeight: 700, marginLeft: '4px' }}>
            {title}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {applicantId && (
          <Link
            to={prefix ? `${prefix}/dashboard` : '/dashboard'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 8px',
              borderRadius: '999px',
              background: 'rgba(16, 185, 129, 0.12)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              color: '#34D399',
              fontSize: '0.72rem',
              fontWeight: 700,
              textDecoration: 'none'
            }}
          >
            <User size={12} />
            <span style={{ maxWidth: '80px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {applicantName || 'Applicant'}
            </span>
          </Link>
        )}

        <button
          onClick={toggleTheme}
          title="Toggle Theme"
          style={{
            background: 'rgba(255, 255, 255, 0.08)',
            border: 'none',
            borderRadius: '10px',
            padding: '7px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'inherit',
            cursor: 'pointer'
          }}
        >
          {isDarkMode ? <Sun size={16} color="#FBBF24" /> : <Moon size={16} color="#3B82F6" />}
        </button>

        {applicantId && (
          <button
            onClick={handleLogout}
            title="Sign Out"
            style={{
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              borderRadius: '10px',
              padding: '7px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#EF4444',
              cursor: 'pointer'
            }}
          >
            <LogOut size={15} />
          </button>
        )}
      </div>
    </header>
  );
}
