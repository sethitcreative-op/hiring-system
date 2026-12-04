import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="site-footer extended-footer no-print">
      {/* Subtle Dot Grid Overlay across entire full-width footer */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          pointerEvents: 'none'
        }}
      />

      <div className="container" style={{ position: 'relative', zIndex: 2 }}>
        <div className="extended-footer-content">
          <div className="extended-footer-badge">
            <Sparkles size={14} color="#60A5FA" />
            <span>Now Accepting Applications</span>
          </div>

          <h2 className="extended-footer-title">
            Your next career move{' '}
            <span className="extended-footer-title-gradient">
              starts right here.
            </span>
          </h2>

          <p className="extended-footer-desc">
            Register your profile and complete our online assessment suite. Our recruitment specialists review completed applications daily.
          </p>

          <div className="extended-footer-actions">
            <Link to="/register" className="btn btn-primary" style={{ padding: '14px 28px', fontSize: '0.96rem', borderRadius: '12px' }}>
              <span>Start Assessment</span>
              <ArrowRight size={17} />
            </Link>
            <Link
              to="/login"
              className="btn extended-footer-signin-btn"
              style={{
                padding: '14px 26px',
                fontSize: '0.96rem',
                borderRadius: '12px'
              }}
            >
              Already Applied? Sign In
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
