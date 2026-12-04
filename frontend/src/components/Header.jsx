import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LogOut, QrCode, Menu, X, ChevronDown, Keyboard, Headphones, Brain, Code, User } from 'lucide-react';
import QRCodeModal from './QRCodeModal';
import { getApplicantSession, clearApplicantSession } from '../utils/auth';

export default function Header() {
  const location = useLocation();

  const session = getApplicantSession();
  const applicantName = session?.name;
  const isLoggedIn = Boolean(session);
  const [isQrModalOpen, setIsQrModalOpen] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  React.useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleNavigation = (e) => {
    if (window.isTestActive) {
      e.preventDefault();
      alert("You cannot navigate to a different page while a test is in progress.");
    } else {
      setMobileMenuOpen(false);
    }
  };

  const handleLogout = (e) => {
    if (window.isTestActive) {
      e.preventDefault();
      alert("You cannot logout while a test is in progress.");
      return;
    }
    clearApplicantSession();
    window.location.href = '/';
  };

  return (
    <>
      <header className="site-header">
        <nav className="container flex items-center justify-between" style={{ height: '72px' }}>
          {/* Brand Logo */}
          <Link 
            to="/" 
            onClick={handleNavigation} 
            className="flex items-center" 
            style={{ 
              gap: '12px', 
              fontWeight: 800, 
              fontSize: '1.35rem', 
              color: 'var(--text-main)', 
              flexShrink: 0,
              textDecoration: 'none'
            }}
          >
            <div style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              overflow: 'hidden',
              boxShadow: '0 2px 10px rgba(37, 99, 235, 0.25)',
              border: '1px solid var(--border-strong)',
              background: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <img 
                src="/img/logo.jpg" 
                alt="HireImpact Logo" 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ color: 'var(--text-main)', letterSpacing: '-0.03em', lineHeight: 1.05, fontFamily: 'var(--font-heading)' }}>
                Hire<span style={{ color: 'var(--accent-rose)' }}>Impact</span>
              </span>
              <span style={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.1em', color: 'var(--text-muted)', textTransform: 'uppercase', marginTop: '2px' }}>
                Talent Portal
              </span>
            </div>
          </Link>
          
          {/* Desktop Navigation Links */}
          <div className="desktop-nav flex gap-lg items-center" style={{ fontSize: '0.92rem', fontWeight: 600 }}>
            <NavLink to="/" current={location.pathname}>Home</NavLink>
            {isLoggedIn ? (
              <>
                <NavLink to="/dashboard" current={location.pathname}>Candidate Dashboard</NavLink>
                <AssessmentsDropdown current={location.pathname} onNavigate={handleNavigation} position={session?.position} />
              </>
            ) : (
              <>
                <a href="/#process" className="nav-anchor-link" style={{ color: 'var(--text-muted)', fontWeight: 500 }}>How It Works</a>
                <a href="/#culture" className="nav-anchor-link" style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Why HireImpact</a>
              </>
            )}
          </div>

          {/* Desktop Action Buttons */}
          <div className="desktop-actions flex items-center" style={{ gap: '10px' }}>
            <button
              type="button"
              onClick={() => setIsQrModalOpen(true)}
              title="Scan QR Code to open on mobile"
              className="btn btn-outline"
              style={{
                height: '38px',
                padding: '0 14px',
                borderRadius: '10px',
                fontSize: '0.84rem'
              }}
            >
              <QrCode size={15} style={{ color: 'var(--accent-blue)' }} />
              <span>QR Code</span>
            </button>

            {isLoggedIn ? (
              <>
                <Link 
                  to="/dashboard" 
                  onClick={handleNavigation}
                  className="flex items-center gap-xs" 
                  style={{ 
                    height: '38px',
                    padding: '0 14px', 
                    background: 'var(--bg-subtle)', 
                    borderRadius: '10px', 
                    border: '1px solid var(--border-strong)',
                    textDecoration: 'none',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <User size={14} style={{ color: 'var(--accent-blue)' }} />
                  <span className="text-muted" style={{ fontSize: '0.82rem' }}>Hi,</span>
                  <span style={{ fontWeight: 700, fontSize: '0.86rem', color: 'var(--text-main)' }}>{applicantName}</span>
                </Link>
                <button 
                  onClick={handleLogout}
                  className="btn btn-outline" 
                  style={{ 
                    height: '38px',
                    padding: '0 14px', 
                    borderRadius: '10px',
                    fontSize: '0.84rem',
                    color: 'var(--danger-color)', 
                    borderColor: 'rgba(239, 68, 68, 0.3)',
                    background: 'rgba(239, 68, 68, 0.06)'
                  }}
                >
                  <LogOut size={15} />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link 
                  to="/login" 
                  onClick={handleNavigation} 
                  className="btn btn-outline" 
                  style={{ height: '38px', padding: '0 18px', borderRadius: '10px', fontSize: '0.86rem' }}
                >
                  Sign In
                </Link>
                <Link 
                  to="/register" 
                  onClick={handleNavigation} 
                  className="btn btn-primary" 
                  style={{ height: '38px', padding: '0 20px', borderRadius: '10px', fontSize: '0.86rem' }}
                >
                  Apply Now
                </Link>
              </>
            )}
          </div>

          {/* Mobile Header Right Controls: Quick CTA + Hamburger */}
          <div className="mobile-header-controls" style={{ display: 'none', alignItems: 'center', gap: '8px' }}>
            {!isLoggedIn ? (
              <Link 
                to="/register" 
                onClick={handleNavigation}
                className="btn btn-primary"
                style={{
                  height: '36px',
                  padding: '0 14px',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  borderRadius: '10px'
                }}
              >
                Apply
              </Link>
            ) : (
              <Link 
                to="/dashboard"
                onClick={handleNavigation}
                style={{
                  height: '36px',
                  padding: '0 12px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  borderRadius: '10px',
                  background: 'rgba(37, 99, 235, 0.12)',
                  color: 'var(--accent-blue)',
                  border: '1px solid rgba(37, 99, 235, 0.28)'
                }}
              >
                Dashboard
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="mobile-menu-toggle"
              aria-label="Toggle navigation menu"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: mobileMenuOpen ? 'rgba(37, 99, 235, 0.15)' : 'var(--bg-subtle)',
                border: mobileMenuOpen ? '1px solid var(--accent-blue)' : '1px solid var(--border-strong)',
                color: 'var(--text-main)',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>

        {/* Mobile Drawer Navigation Menu */}
        {mobileMenuOpen && (
          <div className="mobile-nav-drawer animate-fade-in">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <MobileNavLink to="/" current={location.pathname} onClick={handleNavigation}>Home</MobileNavLink>
              {isLoggedIn && (
                <>
                  <MobileNavLink to="/dashboard" current={location.pathname} onClick={handleNavigation}>Candidate Dashboard</MobileNavLink>
                  <MobileAssessmentsAccordion current={location.pathname} onNavigate={handleNavigation} position={session?.position} />
                </>
              )}
            </div>

            <div style={{ height: '1px', background: 'var(--border-color)', margin: '6px 0' }} />

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button
                type="button"
                onClick={() => { setIsQrModalOpen(true); setMobileMenuOpen(false); }}
                className="btn btn-outline"
                style={{
                  width: '100%',
                  padding: '11px',
                  fontSize: '0.88rem',
                  color: 'var(--accent-blue)',
                  borderColor: 'rgba(37, 99, 235, 0.3)',
                  background: 'rgba(37, 99, 235, 0.08)'
                }}
              >
                <QrCode size={17} />
                <span>Show Official QR Code</span>
              </button>

              {isLoggedIn ? (
                <button 
                  onClick={handleLogout}
                  className="btn btn-outline"
                  style={{
                    width: '100%',
                    padding: '11px',
                    fontSize: '0.88rem',
                    color: 'var(--danger-color)',
                    borderColor: 'rgba(239, 68, 68, 0.3)',
                    background: 'rgba(239, 68, 68, 0.06)'
                  }}
                >
                  <LogOut size={16} />
                  <span>Logout ({applicantName})</span>
                </button>
              ) : (
                <div style={{ display: 'flex', gap: '10px' }}>
                  <Link
                    to="/login"
                    onClick={handleNavigation}
                    className="btn btn-outline"
                    style={{
                      flex: 1,
                      padding: '11px',
                      textAlign: 'center',
                      fontSize: '0.88rem'
                    }}
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={handleNavigation}
                    className="btn btn-primary"
                    style={{
                      flex: 1,
                      padding: '11px',
                      textAlign: 'center',
                      fontSize: '0.88rem'
                    }}
                  >
                    Apply Now
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* System QR Code Modal */}
      <QRCodeModal 
        isOpen={isQrModalOpen} 
        onClose={() => setIsQrModalOpen(false)} 
      />
    </>
  );
}

function NavLink({ to, current, children }) {
  const isActive = current === to;
  const handleClick = (e) => {
    if (window.isTestActive) {
      e.preventDefault();
      alert("You cannot navigate to a different page while a test is in progress.");
    }
  };
  return (
    <Link 
      to={to} 
      onClick={handleClick}
      style={{ 
        color: isActive ? 'var(--text-main)' : 'var(--text-muted)',
        fontWeight: isActive ? 700 : 500,
        position: 'relative',
        padding: '8px 0'
      }}
    >
      {children}
      {isActive && (
        <span style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '2px',
          background: 'var(--gradient-primary)',
          borderRadius: '2px'
        }}></span>
      )}
    </Link>
  );
}

function MobileNavLink({ to, current, onClick, children }) {
  const isActive = current === to;
  return (
    <Link 
      to={to} 
      onClick={onClick}
      style={{ 
        color: isActive ? 'var(--accent-blue)' : 'var(--text-main)',
        fontWeight: isActive ? 700 : 500,
        padding: '12px 14px',
        borderRadius: '10px',
        background: isActive ? 'rgba(37, 99, 235, 0.1)' : 'transparent',
        border: isActive ? '1px solid rgba(37, 99, 235, 0.25)' : '1px solid transparent',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontSize: '0.92rem',
        textDecoration: 'none',
        transition: 'all 0.2s'
      }}
    >
      <span>{children}</span>
      {isActive && <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-blue)' }}></span>}
    </Link>
  );
}

function AssessmentsDropdown({ current, onNavigate, position = 'Agent' }) {
  const [isOpen, setIsOpen] = React.useState(false);
  const dropdownRef = React.useRef(null);
  const timeoutRef = React.useRef(null);

  const isWebDeveloper = position?.toLowerCase().includes('web') || position?.toLowerCase().includes('developer');

  const allItems = [
    {
      to: '/typing',
      label: 'Typing Speed',
      subtitle: 'WPM & Accuracy Evaluation',
      icon: Keyboard,
      color: '#3B82F6',
      bg: 'rgba(59, 130, 246, 0.14)',
      forWebDev: false
    },
    {
      to: '/bpo',
      label: 'BPO Knowledge',
      subtitle: 'Industry & Service Aptitude',
      icon: Headphones,
      color: '#F43F5E',
      bg: 'rgba(244, 63, 94, 0.14)',
      forWebDev: false
    },
    {
      to: '/personality',
      label: 'Personality Profile',
      subtitle: 'Behavioral & Culture Match',
      icon: Brain,
      color: '#8B5CF6',
      bg: 'rgba(139, 92, 246, 0.14)',
      forWebDev: false
    },
    {
      to: '/coding',
      label: 'Practical Assessment',
      subtitle: 'Full-Stack Bug Audit (45m)',
      icon: Code,
      color: '#0EA5E9',
      bg: 'rgba(14, 165, 233, 0.14)',
      forWebDev: true
    }
  ];

  const items = allItems.filter(item => isWebDeveloper ? item.forWebDev : !item.forWebDev);
  const assessmentRoutes = items.map(item => item.to);
  const isActive = assessmentRoutes.includes(current);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 180);
  };

  React.useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  React.useEffect(() => {
    setIsOpen(false);
  }, [current]);

  return (
    <div 
      ref={dropdownRef}
      className="assessments-dropdown-container"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{ position: 'relative' }}
    >
      <button
        type="button"
        onClick={() => setIsOpen(prev => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="true"
        style={{
          background: 'none',
          border: 'none',
          outline: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          color: isActive || isOpen ? 'var(--text-main)' : 'var(--text-muted)',
          fontWeight: isActive ? 700 : 500,
          fontSize: '0.92rem',
          padding: '8px 0',
          position: 'relative',
          transition: 'color 0.2s ease',
          fontFamily: 'inherit'
        }}
      >
        <span>Assessments</span>
        <ChevronDown 
          size={15} 
          style={{
            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
            color: isActive || isOpen ? 'var(--accent-blue)' : 'currentColor',
            opacity: isActive || isOpen ? 1 : 0.75
          }}
        />
        {isActive && (
          <span style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '2px',
            background: 'var(--gradient-primary)',
            borderRadius: '2px'
          }}></span>
        )}
      </button>

      {isOpen && (
        <div
          className="assessments-dropdown-menu"
          style={{
            position: 'absolute',
            top: '100%',
            left: '50%',
            transform: 'translateX(-50%)',
            paddingTop: '8px',
            zIndex: 60
          }}
        >
          <div className="assessments-dropdown-card">
            {items.map((item) => {
              const isItemActive = current === item.to;
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={(e) => {
                    onNavigate(e);
                    setIsOpen(false);
                  }}
                  className={`assessments-dropdown-link ${isItemActive ? 'active' : ''}`}
                >
                  <div
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '9px',
                      background: item.bg,
                      color: item.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <Icon size={17} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span
                      style={{
                        fontSize: '0.9rem',
                        fontWeight: isItemActive ? 700 : 600,
                        color: isItemActive ? 'var(--accent-blue)' : 'var(--text-main)',
                        lineHeight: 1.2
                      }}
                    >
                      {item.label}
                    </span>
                    <span
                      style={{
                        fontSize: '0.74rem',
                        color: 'var(--text-muted)',
                        marginTop: '2px'
                      }}
                    >
                      {item.subtitle}
                    </span>
                  </div>
                  {isItemActive && (
                    <span
                      style={{
                        marginLeft: 'auto',
                        width: '6px',
                        height: '6px',
                        borderRadius: '50%',
                        background: 'var(--accent-blue)'
                      }}
                    />
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function MobileAssessmentsAccordion({ current, onNavigate, position = 'Agent' }) {
  const isWebDeveloper = position?.toLowerCase().includes('web') || position?.toLowerCase().includes('developer');

  const allItems = [
    { to: '/typing', label: 'Typing Speed', icon: Keyboard, color: '#3B82F6', forWebDev: false },
    { to: '/bpo', label: 'BPO Knowledge', icon: Headphones, color: '#F43F5E', forWebDev: false },
    { to: '/personality', label: 'Personality Profile', icon: Brain, color: '#8B5CF6', forWebDev: false },
    { to: '/coding', label: 'Practical Assessment', icon: Code, color: '#0EA5E9', forWebDev: true }
  ];

  const items = allItems.filter(item => isWebDeveloper ? item.forWebDev : !item.forWebDev);
  const assessmentRoutes = items.map(item => item.to);
  const isAnyActive = assessmentRoutes.includes(current);
  const [isExpanded, setIsExpanded] = React.useState(isAnyActive || true);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
      <button
        type="button"
        onClick={() => setIsExpanded(prev => !prev)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
          padding: '12px 14px',
          borderRadius: '10px',
          background: isAnyActive ? 'rgba(37, 99, 235, 0.1)' : 'transparent',
          border: isAnyActive ? '1px solid rgba(37, 99, 235, 0.25)' : '1px solid transparent',
          color: isAnyActive ? 'var(--accent-blue)' : 'var(--text-main)',
          fontWeight: isAnyActive ? 700 : 500,
          fontSize: '0.92rem',
          cursor: 'pointer',
          fontFamily: 'inherit',
          textAlign: 'left'
        }}
      >
        <span>Assessments</span>
        <ChevronDown 
          size={16} 
          style={{
            transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s ease',
            color: 'currentColor'
          }}
        />
      </button>

      {isExpanded && (
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '4px',
          paddingLeft: '12px',
          marginTop: '2px',
          borderLeft: '2px solid var(--border-color)',
          marginLeft: '14px'
        }}>
          {items.map((item) => {
            const isActive = current === item.to;
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={onNavigate}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  background: isActive ? 'rgba(37, 99, 235, 0.12)' : 'var(--bg-subtle)',
                  border: isActive ? '1px solid rgba(37, 99, 235, 0.28)' : '1px solid var(--border-color)',
                  color: isActive ? 'var(--accent-blue)' : 'var(--text-main)',
                  textDecoration: 'none',
                  fontSize: '0.88rem',
                  fontWeight: isActive ? 700 : 500
                }}
              >
                <Icon size={16} style={{ color: item.color }} />
                <span>{item.label}</span>
                {isActive && <span style={{ marginLeft: 'auto', width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-blue)' }}></span>}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
