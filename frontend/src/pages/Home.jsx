import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Sparkles, Zap, Shield, Users, Clock,
  CheckCircle2, ChevronRight,
  Briefcase, HeartHandshake, TrendingUp, Globe, Headphones,
  QrCode, Smartphone
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import QRCodeModal from '../components/QRCodeModal';

/* ── Animated counter hook ─────────────────────────── */
function useCounter(target, duration = 1400) {
  const [count, setCount] = useState(0);
  const currentCountRef = useRef(0);
  const hasIntersectedRef = useRef(false);
  const ref = useRef(null);

  useEffect(() => {
    currentCountRef.current = count;
  }, [count]);

  useEffect(() => {
    if (target === undefined || target === null) return;

    const animateToTarget = (startVal) => {
      if (startVal === target) {
        setCount(target);
        return;
      }
      const diff = target - startVal;
      const startTime = performance.now();
      const animDuration = Math.min(duration, Math.max(300, Math.abs(diff) * 40));

      let frameId;
      const tick = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / animDuration, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        const nextVal = Math.round(startVal + diff * ease);
        setCount(nextVal);

        if (progress < 1) {
          frameId = requestAnimationFrame(tick);
        } else {
          setCount(target);
        }
      };

      frameId = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(frameId);
    };

    let cleanupAnim = null;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        hasIntersectedRef.current = true;
        if (cleanupAnim) cleanupAnim();
        cleanupAnim = animateToTarget(currentCountRef.current);
      }
    }, { threshold: 0.2 });

    if (ref.current) observer.observe(ref.current);

    if (hasIntersectedRef.current) {
      cleanupAnim = animateToTarget(currentCountRef.current);
    }

    return () => {
      observer.disconnect();
      if (cleanupAnim) cleanupAnim();
    };
  }, [target, duration]);

  return [count, ref];
}

/* ── Stat chip ────────────────────────────────────── */
function StatChip({ target, suffix, label, sublabel }) {
  const [count, ref] = useCounter(target);
  return (
    <div ref={ref} style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-start',
      padding: '16px 20px',
      borderRadius: '16px',
      background: 'var(--bg-subtle)',
      border: '1px solid var(--border-color)'
    }}>
      <span className="text-gradient" style={{
        fontSize: 'clamp(1.85rem, 2.8vw, 2.4rem)',
        fontWeight: 800,
        fontFamily: 'var(--font-heading)',
        lineHeight: 1.1
      }}>
        {count}{suffix}
      </span>
      <span style={{ fontSize: '0.92rem', color: 'var(--text-main)', fontWeight: 700, marginTop: '6px' }}>
        {label}
      </span>
      {sublabel && (
        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
          {sublabel}
        </span>
      )}
    </div>
  );
}

/* ── Step card ──────────────────────────────────────── */
function StepCard({ num, icon: Icon, title, desc, accent, badge }) {
  return (
    <div className="home-step-card" style={{ '--accent': accent }}>
      <div className="home-step-num">{num}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '18px' }}>
        <div className="home-step-icon" style={{ background: `${accent}18`, color: accent, border: `1px solid ${accent}35` }}>
          <Icon size={24} />
        </div>
        {badge && (
          <span style={{
            fontSize: '0.72rem',
            fontWeight: 700,
            padding: '4px 10px',
            borderRadius: '999px',
            background: `${accent}15`,
            color: accent,
            border: `1px solid ${accent}30`
          }}>
            {badge}
          </span>
        )}
      </div>
      <h4 style={{ margin: '0 0 10px', fontSize: '1.2rem', color: 'var(--text-main)' }}>{title}</h4>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.94rem', lineHeight: 1.65, margin: 0 }}>{desc}</p>
    </div>
  );
}

/* ── Perk card ──────────────────────────────────────── */
function PerkCard({ icon: Icon, title, desc, accent, big }) {
  return (
    <div className={`bento-card perk-card${big ? ' col-span-2' : ''}`}
      style={{ '--accent': accent, position: 'relative', overflow: 'hidden' }}>
      <div style={{
        position: 'absolute', top: '-50px', right: '-50px',
        width: '150px', height: '150px', borderRadius: '50%',
        background: `${accent}12`, pointerEvents: 'none'
      }} />
      <div style={{
        width: '48px', height: '48px', borderRadius: '13px',
        background: `${accent}18`, border: `1px solid ${accent}30`,
        display: 'flex', alignItems: 'center',
        justifyContent: 'center', color: accent, marginBottom: '18px'
      }}>
        <Icon size={24} />
      </div>
      <h4 style={{ marginBottom: '8px', color: 'var(--text-main)', fontSize: '1.15rem' }}>{title}</h4>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.93rem', lineHeight: 1.65, margin: 0 }}>{desc}</p>
    </div>
  );
}

export default function Home() {
  const [qrOpen, setQrOpen] = useState(false);
  const [applicantCount, setApplicantCount] = useState(0);

  useEffect(() => {
    let isMounted = true;
    const fetchApplicantCount = async () => {
      try {
        const res = await fetch('/backend/api/public/get_applicant_count.php');
        const data = await res.json();
        if (isMounted && data && typeof data.count === 'number') {
          setApplicantCount(data.count);
        }
      } catch (err) {
        console.error('Failed to fetch applicant count:', err);
      }
    };

    fetchApplicantCount();
    const interval = setInterval(fetchApplicantCount, 8000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <div>
      {/* ═══════════════════════════════════════════════════
          HERO SECTION
      ═══════════════════════════════════════════════════ */}
      <section className="hero-section">
        {/* Ambient Orbs */}
        <div className="hero-orb" style={{ top: '-12%', left: '-6%', width: '540px', height: '540px', background: 'radial-gradient(circle, rgba(37,99,235,0.14) 0%, transparent 70%)' }} />
        <div className="hero-orb" style={{ bottom: '-18%', right: '-6%', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(225,29,72,0.12) 0%, transparent 70%)' }} />

        {/* Subtle Dot Grid Overlay */}
        <div className="hero-grid-overlay" />

        <div className="container" style={{ position: 'relative', zIndex: 10 }}>
          <div className="hero-grid">

            {/* Left Column — Enterprise Copy */}
            <div className="animate-reveal hero-copy">
              <div className="pill mb-md" style={{
                background: 'rgba(37, 99, 235, 0.1)',
                border: '1px solid rgba(37, 99, 235, 0.28)',
                color: 'var(--accent-blue)',
                padding: '7px 15px'
              }}>
                <Sparkles size={14} />
                <span>Actively Hiring — BPO &amp; Technical Tracks</span>
              </div>

              <h1 className="hero-title" style={{ marginBottom: '20px' }}>
                Launch your career with a{' '}
                <span className="text-gradient">trusted enterprise</span>{' '}
                in the Philippines.
              </h1>

              <p className="hero-subtitle" style={{
                color: 'var(--text-muted)',
                fontSize: '1.08rem',
                maxWidth: '520px',
                lineHeight: 1.75,
                marginBottom: '32px'
              }}>
                HireImpact streamlines talent evaluation for ambitious customer experience professionals and software developers. Complete your online assessment today and receive feedback within 24 hours.
              </p>

              <div className="hero-cta-group" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
                <Link to="/register" className="btn btn-primary animate-pulse-glow" style={{ fontSize: '1rem', padding: '14px 30px', borderRadius: '12px' }}>
                  <span>Apply Now</span>
                  <ArrowRight size={18} />
                </Link>
                <button
                  type="button"
                  onClick={() => setQrOpen(true)}
                  className="btn btn-outline desktop-only-btn"
                  style={{
                    fontSize: '0.96rem',
                    padding: '14px 22px',
                    borderRadius: '12px',
                    borderColor: 'rgba(37, 99, 235, 0.35)',
                    color: 'var(--accent-blue)',
                    background: 'rgba(37, 99, 235, 0.06)'
                  }}
                >
                  <QrCode size={18} />
                  <span>Scan with Phone</span>
                </button>
                <a href="#process" className="btn btn-outline" style={{ fontSize: '0.96rem', padding: '14px 24px', borderRadius: '12px' }}>
                  How It Works
                </a>
              </div>

              {/* Trust Badges */}
              <div className="hero-trust-badges" style={{ display: 'flex', gap: '22px', marginTop: '36px', flexWrap: 'wrap' }}>
                {['Free to Apply', 'Results in 24 Hours', 'Verified Digital Assessments'].map(t => (
                  <div key={t} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontSize: '0.86rem', fontWeight: 600 }}>
                    <CheckCircle2 size={16} style={{ color: 'var(--accent-green)', flexShrink: 0 }} />
                    <span>{t}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column — Structured Enterprise Assessment Showcase */}
            <div className="hero-showcase-stack animate-reveal delay-200">
              
              {/* Top Bar: Portal Status (Ratings removed) */}
              <div className="glass-panel" style={{
                padding: '12px 20px',
                borderRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: '12px'
              }}>
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: 'var(--accent-green)',
                  background: 'rgba(16, 185, 129, 0.12)',
                  border: '1px solid rgba(16, 185, 129, 0.25)',
                  padding: '4px 10px',
                  borderRadius: '999px'
                }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-green)' }} />
                  Portal Online
                </span>
              </div>

              {/* Middle Row: 2 Assessment Modules */}
              <div className="hero-showcase-row">
                {/* Typing Speed Card (Target & Accuracy benchmark removed) */}
                <div className="glass-panel" style={{ 
                  padding: '22px', 
                  borderRadius: '18px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}>
                  <div>
                    <div style={{
                      width: '40px', height: '40px', borderRadius: '11px',
                      background: 'linear-gradient(135deg, #2563EB, #60A5FA)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff',
                      marginBottom: '14px'
                    }}>
                      <Zap size={20} />
                    </div>
                    <h4 style={{ marginBottom: '6px', fontSize: '1.05rem', color: 'var(--text-main)' }}>Typing Assessment</h4>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.83rem', lineHeight: 1.55, margin: 0 }}>
                      Real-time speed and accuracy benchmarking for BPO agents.
                    </p>
                  </div>
                </div>

                {/* Culture & Personality Card */}
                <div className="glass-panel" style={{ padding: '22px', borderRadius: '18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                      <div style={{
                        width: '40px', height: '40px', borderRadius: '11px',
                        background: 'linear-gradient(135deg, #7C3AED, #A78BFA)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff'
                      }}>
                        <Users size={20} />
                      </div>
                      <span style={{
                        fontWeight: 700, fontSize: '0.76rem', padding: '4px 10px',
                        background: 'rgba(139, 92, 246, 0.14)', color: 'var(--accent-purple)', borderRadius: '999px'
                      }}>
                        Role Fit
                      </span>
                    </div>
                    <h4 style={{ marginBottom: '6px', fontSize: '1.05rem', color: 'var(--text-main)' }}>BPO &amp; Personality</h4>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.83rem', lineHeight: 1.55, margin: 0 }}>
                      Scenario-based aptitude and behavioral trait matching.
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', marginTop: '14px', flexWrap: 'wrap' }}>
                    {['Resilience', 'Teamwork', 'Detail'].map(tag => (
                      <span key={tag} style={{
                        fontSize: '0.7rem',
                        fontWeight: 600,
                        padding: '3px 8px',
                        borderRadius: '6px',
                        background: 'var(--bg-tertiary)',
                        color: 'var(--text-secondary)',
                        border: '1px solid var(--border-color)'
                      }}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Mobile QR Card (Web Developer practical track removed) */}
              <div 
                className="glass-panel" 
                onClick={() => setQrOpen(true)}
                style={{
                  padding: '16px 20px',
                  borderRadius: '18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '16px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  border: '1px solid var(--border-color)'
                }}
                title="Click to expand System QR Code"
              >
                <div style={{
                  background: '#FFFFFF',
                  padding: '5px',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                  flexShrink: 0
                }}>
                  <QRCodeSVG
                    value="https://hiring.impactprophcrm.com/register"
                    size={46}
                    level="M"
                  />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.72rem', color: 'var(--accent-blue)', fontWeight: 700, marginBottom: '2px' }}>
                    <Smartphone size={13} />
                    <span>MOBILE APPLY</span>
                  </div>
                  <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-main)' }}>
                    Scan QR Code to Apply
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Click or tap to expand full QR code
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════
          ENTERPRISE METRICS STRIP
      ═══════════════════════════════════════════════════ */}
      <section className="metrics-strip-section">
        <div className="container">
          <div className="metrics-strip-grid">
            <StatChip target={applicantCount} suffix={applicantCount >= 1000 ? '+' : ''} label="Candidates Evaluated" sublabel="Across BPO & Tech tracks" />
            <StatChip target={24} suffix=" hrs" label="Fast-Track Review" sublabel="From assessment to interview" />
            <StatChip target={98} suffix="%" label="Role Match Accuracy" sublabel="Data-driven placement" />
            <StatChip target={100} suffix="%" label="Data Privacy Compliant" sublabel="Secure candidate records" />
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════
          HOW IT WORKS — 3-STEP PROCESS
      ═══════════════════════════════════════════════════ */}
      <section id="process" className="process-section">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '52px' }}>
            <div className="pill mb-sm" style={{
              display: 'inline-flex',
              background: 'rgba(244, 63, 94, 0.1)',
              border: '1px solid rgba(244, 63, 94, 0.25)',
              color: 'var(--accent-rose)'
            }}>
              <Briefcase size={14} />
              <span>Streamlined Evaluation Workflow</span>
            </div>
            <h2 style={{ marginBottom: '14px' }}>3 steps to your new career</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', maxWidth: '580px', margin: '0 auto' }}>
              Our standardized online assessment pipeline evaluates your core strengths and matches you with the ideal team in under 24 hours.
            </p>
          </div>

          <div className="process-steps-grid">
            <StepCard
              num="01"
              icon={Zap}
              badge="Step 1 · 2 Mins"
              title="Register & Select Track"
              accent="#2563EB"
              desc="Create your candidate profile and select either the BPO Customer Operations track or the Web Developer technical track."
            />
            <StepCard
              num="02"
              icon={Globe}
              badge="Step 2 · 20–45 Mins"
              title="Complete Skill Assessments"
              accent="#8B5CF6"
              desc="Take the guided Typing, BPO Knowledge, and Personality modules—or complete the 45-minute full-stack code audit for developers."
            />
            <StepCard
              num="03"
              icon={HeartHandshake}
              badge="Step 3 · Fast Review"
              title="Submit & Interview"
              accent="#E11D48"
              desc="Submit your completed assessment profile directly to our recruitment team for immediate evaluation and onboarding."
            />
          </div>

          <div style={{ textAlign: 'center', marginTop: '44px' }}>
            <Link to="/register" className="btn btn-primary" style={{ fontSize: '0.98rem', padding: '14px 32px', borderRadius: '12px' }}>
              <span>Start Your Assessment</span>
              <ChevronRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════
          WHY JOIN US — ENTERPRISE BENTO GRID
      ═══════════════════════════════════════════════════ */}
      <section id="culture" className="culture-section">
        <div className="container">
          <div style={{ marginBottom: '48px' }}>
            <div className="pill mb-sm" style={{
              display: 'inline-flex',
              background: 'rgba(20, 184, 166, 0.1)',
              border: '1px solid rgba(20, 184, 166, 0.25)',
              color: 'var(--accent-teal)'
            }}>
              <Sparkles size={14} />
              <span>Why Choose HireImpact</span>
            </div>
            <h2 style={{ maxWidth: '520px', marginBottom: '12px' }}>More than a job. A long-term career.</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', maxWidth: '540px', margin: 0 }}>
              We invest in world-class training, transparent promotion pathways, and a people-first workplace environment.
            </p>
          </div>

          <div className="culture-bento-grid">
            {/* Tall Feature Card */}
            <div className="bento-card culture-tall-card">
              <div style={{
                position: 'absolute', bottom: '-70px', right: '-70px',
                width: '260px', height: '260px', borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(37, 99, 235, 0.18) 0%, transparent 70%)',
                pointerEvents: 'none'
              }} />
              <div>
                <div style={{
                  width: '52px', height: '52px', borderRadius: '14px',
                  background: 'rgba(20, 184, 166, 0.16)',
                  border: '1px solid rgba(20, 184, 166, 0.3)',
                  display: 'flex', alignItems: 'center',
                  justifyContent: 'center', color: 'var(--accent-teal)', marginBottom: '22px'
                }}>
                  <Shield size={26} />
                </div>
                <h3 style={{ marginBottom: '14px', fontSize: '1.5rem', color: 'var(--text-main)' }}>
                  Enterprise Security &amp; Workplace Trust
                </h3>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: '0.96rem', margin: 0 }}>
                  We operate with strict adherence to international data privacy and labor standards. Your candidate information is protected, and our evaluation rubrics are 100% objective and merit-based.
                </p>
              </div>
              <div style={{
                display: 'flex',
                gap: '32px',
                marginTop: '32px',
                paddingTop: '20px',
                borderTop: '1px solid var(--border-color)'
              }}>
                <div>
                  <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--accent-teal)', lineHeight: 1.1 }}>100%</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, marginTop: '4px' }}>Data Compliant</div>
                </div>
                <div>
                  <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--accent-blue)', lineHeight: 1.1 }}>25+</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, marginTop: '4px' }}>Years Leadership</div>
                </div>
              </div>
            </div>

            <PerkCard
              icon={TrendingUp}
              title="Accelerated Career Growth"
              accent="#2563EB"
              desc="Internal promotion pathways and clear performance milestones that reward your dedication and skill."
            />
            <PerkCard
              icon={Clock}
              title="Structured & Flexible Shifts"
              accent="#8B5CF6"
              desc="Well-planned schedules designed to support sustainable productivity and personal work-life balance."
            />
            <PerkCard
              icon={HeartHandshake}
              title="Supportive Team Culture"
              accent="#E11D48"
              desc="A collaborative, inclusive workplace where every specialist and developer is mentored to succeed."
            />
            <PerkCard
              icon={Headphones}
              title="Paid Enterprise Training"
              accent="#D97706"
              desc="Comprehensive onboarding, communication coaching, and technical upskilling provided from day one."
            />
          </div>
        </div>
      </section>

      {/* System QR Code Modal */}
      <QRCodeModal 
        isOpen={qrOpen} 
        onClose={() => setQrOpen(false)} 
      />
    </div>
  );
}
