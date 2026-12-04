import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import MobileHeader from '../components/MobileHeader';
import MobileBottomNav from '../components/MobileBottomNav';
import '../mobile.css';

export default function MobileLayout() {
  const location = useLocation();

  // Hide bottom nav during active tests to maximize screen space & focus
  const isTestActive = location.pathname.includes('/typing') || 
                       location.pathname.includes('/bpo') || 
                       location.pathname.includes('/personality');

  const cleanPath = location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
  const isAuthRoute = cleanPath.endsWith('/login') || 
                      cleanPath.endsWith('/register') || 
                      cleanPath === '/login' || 
                      cleanPath === '/register';

  return (
    <div className="mobile-shell-wrapper">
      <div className="mobile-app-shell">
        {!isAuthRoute && <MobileHeader />}
        
        <main className="mobile-content" style={{ 
          paddingBottom: (isTestActive || isAuthRoute) ? '24px' : '96px',
          paddingTop: isAuthRoute ? '16px' : undefined
        }}>
          <Outlet />
        </main>

        {!isTestActive && !isAuthRoute && <MobileBottomNav />}
      </div>
    </div>
  );
}
