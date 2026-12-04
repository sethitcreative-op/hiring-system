import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Sparkles, ArrowRight, Zap, ShieldCheck, CheckCircle2, 
  Briefcase, Clock, Users, ChevronRight, Award, Smartphone, QrCode
} from 'lucide-react';

export default function MobileHome() {
  const navigate = useNavigate();
  const applicantId = localStorage.getItem('applicant_id');
  const applicantName = localStorage.getItem('applicant_name');

  const openRoles = [
    {
      title: 'Customer Service Representative',
      dept: 'Voice / Inbound',
      salary: '₱22,000 - ₱30,000 / mo',
      badge: 'Urgent Hiring',
      color: '#3B82F6'
    },
    {
      title: 'Technical Support Specialist',
      dept: 'Blended / Email & Chat',
      salary: '₱26,000 - ₱35,000 / mo',
      badge: 'Hot Role',
      color: '#10B981'
    },
    {
      title: 'Outbound Sales Associate',
      dept: 'International BPO',
      salary: '₱25,000 + Commissions',
      badge: 'Top Commission',
      color: '#F59E0B'
    }
  ];

  const steps = [
    { num: '01', title: 'Quick Profile', desc: 'Fill in your name, contact, and preferred role in under 60 seconds.' },
    { num: '02', title: 'Skill Assessments', desc: 'Complete typing speed, BPO English, and personality tests on your phone.' },
    { num: '03', title: 'Same-Day Review', desc: 'Recruitment team reviews your test scores for immediate interview scheduling.' }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

      {/* ────── QR Scan Fast-Track Notice ────── */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '10px 14px',
        borderRadius: '16px',
        background: 'rgba(59, 130, 246, 0.12)',
        border: '1px solid rgba(59, 130, 246, 0.25)',
        color: '#60A5FA',
        fontSize: '0.78rem',
        fontWeight: 600
      }}>
        <QrCode size={16} style={{ flexShrink: 0 }} />
        <span>Scanned from QR code? You are on the fast-track mobile portal!</span>
      </div>

      {/* ────── Hero Showcase Card ────── */}
      <div className="mobile-card" style={{ padding: 0 }}>
        {/* Collage Banner */}
        <div style={{ position: 'relative', height: '180px', overflow: 'hidden' }}>
          <img 
            src="/img/qr_bg.jpg" 
            alt="HireImpact Team" 
            style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.7) contrast(1.1)' }} 
          />
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.2) 0%, rgba(9, 13, 26, 0.95) 100%)'
          }} />
          
          <div style={{
            position: 'absolute',
            top: '14px',
            left: '14px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '5px 12px',
            borderRadius: '999px',
            background: 'rgba(255, 255, 255, 0.2)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            color: '#FFFFFF',
            fontSize: '0.72rem',
            fontWeight: 700
          }}>
            <Sparkles size={12} color="#FBBF24" />
            HIREIMPACT TEAM CULTURE
          </div>
        </div>

        {/* Hero Content */}
        <div style={{ padding: '16px 20px 22px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800, letterSpacing: '-0.5px', lineHeight: 1.2, margin: '0 0 6px' }}>
              Launch Your Next <span style={{ background: 'linear-gradient(135deg, #60A5FA, #F87171)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>BPO Career</span>
            </h1>
            <p style={{ color: 'var(--mobile-muted)', fontSize: '0.86rem', lineHeight: 1.5, margin: 0 }}>
              Apply directly from your smartphone and complete quick skill assessments in just 15 minutes.
            </p>
          </div>

          {/* Quick Metrics */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', padding: '12px 8px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '14px', border: '1px solid var(--mobile-card-border)', textAlign: 'center' }}>
            <div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#60A5FA' }}>15m</div>
              <div style={{ fontSize: '0.68rem', color: 'var(--mobile-muted)' }}>Avg Test</div>
            </div>
            <div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#34D399' }}>98%</div>
              <div style={{ fontSize: '0.68rem', color: 'var(--mobile-muted)' }}>Pass Rate</div>
            </div>
            <div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#F87171' }}>24h</div>
              <div style={{ fontSize: '0.68rem', color: 'var(--mobile-muted)' }}>HR Feedback</div>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {applicantId ? (
              <Link to="/mobile/dashboard" className="mobile-btn mobile-btn-success">
                <span>Continue Assessment ({applicantName})</span>
                <ArrowRight size={18} />
              </Link>
            ) : (
              <>
                <Link to="/mobile/register" className="mobile-btn mobile-btn-primary">
                  <span>Start Fast Application</span>
                  <ArrowRight size={18} />
                </Link>
                <Link to="/mobile/login" className="mobile-btn mobile-btn-outline">
                  <span>Already Registered? Sign In</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ────── Active Open Roles ────── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>
            Featured Opportunities
          </h2>
          <span style={{ fontSize: '0.74rem', color: '#60A5FA', fontWeight: 600 }}>3 Active</span>
        </div>

        {openRoles.map((role, idx) => (
          <div 
            key={idx} 
            className="mobile-card"
            onClick={() => navigate(applicantId ? '/mobile/dashboard' : '/mobile/register')}
            style={{ padding: '16px', cursor: 'pointer' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
              <div>
                <h3 style={{ fontSize: '0.98rem', fontWeight: 700, margin: '0 0 3px' }}>{role.title}</h3>
                <span style={{ fontSize: '0.76rem', color: 'var(--mobile-muted)' }}>{role.dept}</span>
              </div>
              <span style={{
                fontSize: '0.68rem',
                fontWeight: 700,
                padding: '3px 8px',
                borderRadius: '8px',
                background: `${role.color}22`,
                color: role.color,
                border: `1px solid ${role.color}44`
              }}>
                {role.badge}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px', paddingTop: '10px', borderTop: '1px solid var(--mobile-card-border)' }}>
              <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#34D399' }}>{role.salary}</span>
              <span style={{ fontSize: '0.76rem', color: '#60A5FA', display: 'flex', alignItems: 'center', gap: '3px', fontWeight: 600 }}>
                Apply <ChevronRight size={14} />
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* ────── 3-Step Process ────── */}
      <div className="mobile-card" style={{ gap: '14px' }}>
        <h2 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldCheck size={18} color="#60A5FA" />
          <span>How It Works</span>
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {steps.map((st, i) => (
            <div key={i} style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '10px',
                background: 'rgba(59, 130, 246, 0.15)',
                color: '#60A5FA',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '0.8rem',
                flexShrink: 0
              }}>
                {st.num}
              </div>
              <div>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, margin: '0 0 2px' }}>{st.title}</h4>
                <p style={{ fontSize: '0.78rem', color: 'var(--mobile-muted)', margin: 0, lineHeight: 1.4 }}>{st.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Switch to Desktop Site Link */}
      <div style={{ textAlign: 'center', padding: '8px 0 4px' }}>
        <button
          onClick={() => {
            sessionStorage.setItem('prefer_desktop', 'true');
            navigate('/');
          }}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--mobile-muted)',
            fontSize: '0.76rem',
            cursor: 'pointer',
            textDecoration: 'underline'
          }}
        >
          Prefer standard view? Switch to Desktop Site
        </button>
      </div>

    </div>
  );
}
