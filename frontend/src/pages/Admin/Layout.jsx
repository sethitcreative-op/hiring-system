import React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Keyboard, Briefcase, UserCheck, Users,
  LogOut, PhoneCall, Sun, Moon, QrCode,
  Menu, X, Code, ExternalLink, ChevronRight, ShieldCheck
} from 'lucide-react';
import { useTheme } from '../../utils/theme';
import ThemeToggle from '../../components/ThemeToggle';

const ROUTE_META = {
  '/admin': { title: 'Executive Dashboard', category: 'Overview', subtitle: 'Live recruitment metrics & assessment pipeline' },
  '/admin/applicants': { title: 'Candidate Roster', category: 'Overview', subtitle: 'Applicant tracking, status dossiers & PDF reports' },
  '/admin/qr-code': { title: 'System QR Generator', category: 'Overview', subtitle: 'Official recruitment poster & instant mobile registration link' },
  '/admin/typing': { title: 'Typing Speed Assessments', category: 'Assessments', subtitle: 'WPM speed, keystroke accuracy & error analytics' },
  '/admin/bpo': { title: 'BPO Knowledge Assessments', category: 'Assessments', subtitle: 'Customer service aptitude & MCQ qualification scores' },
  '/admin/personality': { title: 'Personality & Behavioral Profiles', category: 'Assessments', subtitle: 'Stress tolerance, teamwork & detail-orientation benchmarks' },
  '/admin/coding': { title: 'Practical Dev Assessments', category: 'Assessments', subtitle: 'Real-time 45-minute full-stack bug-fix session monitor' },
  '/admin/mock-call': { title: 'Mock Call Evaluation Hub', category: 'Assessments', subtitle: 'Structured 6-criteria BPO phone rubric & evaluator scoring' }
};

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isDarkMode, toggleTheme } = useTheme();
  const [mobileSidebarOpen, setMobileSidebarOpen] = React.useState(false);

  // Auto-close sidebar on route change
  React.useEffect(() => {
    setMobileSidebarOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      try {
        await fetch('/backend/api/admin/logout.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token })
        });
      } catch (err) {
        console.error('Logout error:', err);
      }
    }
    localStorage.removeItem('adminToken');
    navigate('/login');
  };

  const navSections = [
    {
      title: 'WORKSPACE OVERVIEW',
      items: [
        { path: '/admin', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/admin/applicants', label: 'Applicants Roster', icon: Users },
        { path: '/admin/qr-code', label: 'System QR Code', icon: QrCode },
      ]
    },
    {
      title: 'ASSESSMENT MODULES',
      items: [
        { path: '/admin/typing', label: 'Typing Tests', icon: Keyboard },
        { path: '/admin/bpo', label: 'BPO Knowledge', icon: Briefcase },
        { path: '/admin/personality', label: 'Personality Tests', icon: UserCheck },
        { path: '/admin/coding', label: 'Practical Dev Test', icon: Code, isNew: true },
        { path: '/admin/mock-call', label: 'Mock Call Eval', icon: PhoneCall, isNew: true },
      ]
    }
  ];

  const normalizedPath = location.pathname.replace(/\/+$/, '') || '/admin';
  const currentMeta = ROUTE_META[normalizedPath] || ROUTE_META['/admin'];

  return (
    <div className="flex bg-animated-mesh admin-layout-root" style={{ width: '100vw', minHeight: '100vh', height: '100vh', overflow: 'hidden', color: 'var(--text-main)' }}>

      {/* Mobile Top App Bar (visible only on screens < 1024px) */}
      <div
        className="admin-mobile-header"
        style={{
          display: 'none',
          height: '64px',
          width: '100%',
          padding: '0 16px',
          background: 'var(--bg-secondary)',
          borderBottom: '1px solid var(--border-color)',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'sticky',
          top: 0,
          zIndex: 40,
          boxSizing: 'border-box'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={() => setMobileSidebarOpen(true)}
            aria-label="Open Admin Navigation"
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              background: 'rgba(59, 130, 246, 0.12)',
              border: '1px solid rgba(59, 130, 246, 0.25)',
              color: 'var(--accent-blue)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <Menu size={20} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '30px', height: '30px', borderRadius: '8px', overflow: 'hidden', flexShrink: 0, border: '1px solid var(--border-color)' }}>
              <img src="/img/logo.jpg" alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div>
              <span style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--text-main)', letterSpacing: '-0.3px' }}>
                Hire<span style={{ color: 'var(--accent-rose)' }}>Impact</span>
              </span>
              <span style={{ fontSize: '0.65rem', color: '#10B981', fontWeight: 700, marginLeft: '6px', background: 'rgba(16, 185, 129, 0.12)', padding: '2px 6px', borderRadius: '4px' }}>
                ADMIN
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ThemeToggle variant="inline" />

          <button
            onClick={handleLogout}
            title="Logout"
            style={{
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              color: '#EF4444',
              cursor: 'pointer',
              borderRadius: '10px',
              padding: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>

      {/* Mobile Backdrop Overlay */}
      {mobileSidebarOpen && (
        <div
          className="admin-mobile-backdrop"
          onClick={() => setMobileSidebarOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'var(--bg-modal-backdrop)',
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
            zIndex: 90
          }}
        />
      )}

      {/* Left Enterprise Sidebar */}
      <aside
        className={`flex flex-col admin-sidebar ${mobileSidebarOpen ? 'mobile-open' : ''}`}
        style={{
          width: '272px',
          minWidth: '272px',
          height: '100vh',
          background: 'var(--bg-secondary)',
          borderRight: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-sm)',
          padding: '20px 0 16px',
          zIndex: 100
        }}
      >
        {/* Brand Header */}
        <div style={{ padding: '0 20px 18px', marginBottom: '16px', borderBottom: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Link to="/admin" style={{ display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '11px',
                overflow: 'hidden',
                boxShadow: '0 4px 12px rgba(37, 99, 235, 0.2)',
                border: '1px solid var(--border-strong)',
                flexShrink: 0
              }}>
                <img src="/img/logo.jpg" alt="HireImpact Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div>
                <h2 className="admin-brand-title" style={{
                  fontSize: '1.3rem',
                  fontWeight: 800,
                  letterSpacing: '-0.4px',
                  lineHeight: 1.15,
                  margin: 0,
                  color: 'var(--text-main)'
                }}>
                  Hire<span style={{ color: 'var(--accent-rose)' }}>Impact</span>
                </h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '3px' }}>
                </div>
              </div>
            </Link>

            {/* Mobile Close Drawer Button */}
            <button
              onClick={() => setMobileSidebarOpen(false)}
              className="admin-sidebar-close-btn"
              aria-label="Close navigation drawer"
              style={{
                display: 'none',
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-color)',
                borderRadius: '8px',
                color: 'var(--text-muted)',
                width: '32px',
                height: '32px',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Navigation by Sections */}
        <nav className="flex flex-col" style={{ padding: '0 14px', flex: 1, overflowY: 'auto' }}>
          {navSections.map((section) => (
            <div key={section.title} style={{ marginBottom: '22px' }}>
              <div style={{
                fontSize: '0.68rem',
                fontWeight: 700,
                color: 'var(--text-subtle)',
                letterSpacing: '0.08em',
                padding: '0 14px 8px',
                textTransform: 'uppercase'
              }}>
                {section.title}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {section.items.map((item) => {
                  const isActive = normalizedPath === item.path;
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileSidebarOpen(false)}
                      className={`admin-nav-link ${isActive ? 'active' : ''}`}
                    >
                      <div className="flex items-center gap-sm">
                        <div style={{
                          color: isActive ? 'var(--accent-blue)' : 'var(--text-muted)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <Icon size={18} />
                        </div>
                        <span>{item.label}</span>
                      </div>

                      {item.isNew && (
                        <span style={{
                          fontSize: '0.62rem',
                          fontWeight: 700,
                          color: '#10B981',
                          background: 'rgba(16, 185, 129, 0.14)',
                          border: '1px solid rgba(16, 185, 129, 0.3)',
                          borderRadius: '6px',
                          padding: '2px 6px',
                          letterSpacing: '0.04em'
                        }}>
                          LIVE
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom User Profile & Quick Actions */}
        <div style={{ padding: '14px 14px 0', borderTop: '1px solid var(--border-color)' }}>
          <Link
            to="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '9px 12px',
              borderRadius: '10px',
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border-color)',
              color: 'var(--text-secondary)',
              fontSize: '0.8rem',
              fontWeight: 600,
              textDecoration: 'none',
              marginBottom: '10px',
              transition: 'all 0.2s'
            }}
          >
            <span>View Candidate Portal</span>
            <ExternalLink size={14} style={{ color: 'var(--text-muted)' }} />
          </Link>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 12px',
            background: 'var(--bg-tertiary)',
            borderRadius: '12px',
            border: '1px solid var(--border-color)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '34px',
                height: '34px',
                borderRadius: '9px',
                background: 'linear-gradient(135deg, #2563EB, #1D4ED8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.8rem',
                color: '#fff',
                boxShadow: '0 2px 8px rgba(37, 99, 235, 0.3)'
              }}>
                AD
              </div>
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-main)' }}>Admin</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Superadmin</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                onClick={toggleTheme}
                title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                style={{
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-strong)',
                  color: 'var(--text-main)',
                  cursor: 'pointer',
                  borderRadius: '8px',
                  padding: '7px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s'
                }}
              >
                {isDarkMode ? <Sun size={15} className="text-amber" /> : <Moon size={15} className="text-primary" />}
              </button>
              <button
                onClick={handleLogout}
                title="Sign Out"
                style={{
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.25)',
                  color: '#EF4444',
                  cursor: 'pointer',
                  borderRadius: '8px',
                  padding: '7px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s'
                }}
              >
                <LogOut size={15} />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area (Sticky Desktop Topbar + Scrollable Viewport) */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', minWidth: 0 }}>

        {/* Sticky Enterprise Topbar on Desktop */}
        <header
          className="admin-desktop-topbar no-print"
          style={{
            height: '68px',
            minHeight: '68px',
            padding: '0 36px',
            background: 'var(--bg-secondary)',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            zIndex: 30
          }}
        >
          {/* Left: Breadcrumbs & Active Module */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              {currentMeta.category}
            </span>
            <ChevronRight size={14} style={{ color: 'var(--text-subtle)', flexShrink: 0 }} />
            <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {currentMeta.title}
            </span>
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              marginLeft: '8px',
              padding: '3px 10px',
              borderRadius: '999px',
              background: 'rgba(16, 185, 129, 0.1)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              color: '#10B981',
              fontSize: '0.72rem',
              fontWeight: 700
            }}>
              <ShieldCheck size={12} /> Live ATS
            </span>
          </div>

          {/* Right: Prominent Theme Toggle, Quick Links & Sign Out */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
            <ThemeToggle variant="inline" showLabel />

            <div style={{ width: '1px', height: '24px', background: 'var(--border-color)' }} />

            <button
              onClick={handleLogout}
              className="btn btn-outline"
              style={{
                padding: '8px 14px',
                borderRadius: '10px',
                fontSize: '0.82rem',
                borderColor: 'rgba(239, 68, 68, 0.3)',
                color: '#EF4444',
                background: 'rgba(239, 68, 68, 0.06)'
              }}
            >
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </header>

        {/* Scrollable Content Viewport */}
        <main className="admin-main-viewport" style={{ flex: 1, overflowY: 'auto', padding: '28px 36px 48px', background: 'transparent' }}>
          <div style={{ maxWidth: '1680px', margin: '0 auto', width: '100%' }}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
