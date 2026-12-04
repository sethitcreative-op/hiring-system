import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, UserPlus, CheckCircle2, LogIn, LayoutDashboard } from 'lucide-react';

export default function MobileBottomNav() {
  const location = useLocation();
  const applicantId = localStorage.getItem('applicant_id');
  const isSubpath = location.pathname.startsWith('/mobile');
  const prefix = isSubpath ? '/mobile' : '';

  const navItems = [
    {
      to: prefix ? prefix : '/',
      label: 'Home',
      icon: Home,
      exact: true
    },
    {
      to: `${prefix}/register`,
      label: 'Apply',
      icon: UserPlus
    },
    {
      to: applicantId ? `${prefix}/dashboard` : `${prefix}/login`,
      label: applicantId ? 'Dashboard' : 'Portal',
      icon: applicantId ? LayoutDashboard : CheckCircle2,
      badge: applicantId ? 'Active' : null
    },
    {
      to: `${prefix}/login`,
      label: applicantId ? 'Account' : 'Sign In',
      icon: LogIn
    }
  ];

  return (
    <nav className="mobile-bottom-nav">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = item.exact 
          ? (location.pathname === item.to || (item.to === '/' && location.pathname === ''))
          : location.pathname.startsWith(item.to);

        return (
          <NavLink
            key={item.to + item.label}
            to={item.to}
            className={`mobile-nav-item ${isActive ? 'active' : ''}`}
          >
            <div style={{ position: 'relative' }}>
              <Icon size={20} strokeWidth={isActive ? 2.4 : 1.8} />
              {item.badge && (
                <span style={{
                  position: 'absolute',
                  top: '-2px',
                  right: '-4px',
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  background: '#10B981',
                  boxShadow: '0 0 6px #10B981'
                }} />
              )}
            </div>
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
