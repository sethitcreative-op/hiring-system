import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Send, ArrowLeft, Headphones, Code, CheckCircle2, UserCheck } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';

export default function Register() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    first_name: '', last_name: '', email: '', phone_number: '', address: '', applied_position: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSelectPosition = (pos) => {
    setFormData({ ...formData, applied_position: pos });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.applied_position) {
      setError('Please select a position track.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/backend/api/public/register_applicant.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      let data = {};
      try {
        data = await response.json();
      } catch (_err) {
        // Fallback if response is empty or non-JSON
      }

      if (response.ok || response.status === 201) {
        if (data.applicant_id) {
          localStorage.setItem('applicant_id', String(data.applicant_id));
          localStorage.setItem('applicant_name', String(data.first_name || formData.first_name || 'Applicant'));
          localStorage.setItem('applicant_position', String(data.applied_position || formData.applied_position || 'Agent'));
        }
        navigate('/dashboard');
      } else {
        setError(data.message || 'Error registering application.');
      }
    } catch (err) {
      console.error('Error:', err);
      setError('Error connecting to backend.');
    } finally {
      setLoading(false);
    }
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '6px',
    fontSize: '0.84rem',
    fontWeight: 600,
    color: 'var(--text-secondary)'
  };

  return (
    <div style={{
      position: 'relative',
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      padding: '32px 20px',
      background: 'var(--gradient-mesh)'
    }}>
      {/* Ambient background glow */}
      <div style={{ position: 'absolute', top: '5%', left: '12%', width: '450px', height: '450px', background: 'radial-gradient(circle, rgba(37,99,235,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '5%', right: '12%', width: '480px', height: '480px', background: 'radial-gradient(circle, rgba(225,29,72,0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div className="animate-fade-in-up" style={{ maxWidth: '760px', width: '100%', position: 'relative', zIndex: 10 }}>
        {/* Navigation Bar: Back to Home + Theme Toggle + Logo */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '16px',
          padding: '0 4px'
        }}>
          <Link
            to="/"
            className="btn btn-outline"
            style={{
              height: '38px',
              padding: '0 14px',
              borderRadius: '10px',
              fontSize: '0.84rem'
            }}
          >
            <ArrowLeft size={15} />
            <span>Back to Home</span>
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ThemeToggle variant="inline" />
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
              <div style={{
                width: '30px',
                height: '30px',
                borderRadius: '8px',
                overflow: 'hidden',
                border: '1px solid var(--border-strong)',
                background: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <img src="/img/logo.jpg" alt="HireImpact Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <span style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-main)', fontFamily: 'var(--font-heading)' }}>
                Hire<span style={{ color: 'var(--accent-rose)' }}>Impact</span>
              </span>
            </Link>
          </div>
        </div>

        <div className="glass-panel animate-scale-up" style={{ width: '100%', padding: '36px 34px', borderRadius: '24px' }}>
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <div className="pill mb-xs" style={{
              background: 'rgba(37, 99, 235, 0.1)',
              border: '1px solid rgba(37, 99, 235, 0.25)',
              color: 'var(--accent-blue)'
            }}>
              <UserCheck size={14} />
              <span>Candidate Onboarding</span>
            </div>
            <h2 style={{ fontSize: '1.85rem', color: 'var(--text-main)', marginBottom: '6px' }}>
              Complete Candidate Registration
            </h2>
            <p className="text-muted" style={{ fontSize: '0.94rem', margin: 0 }}>
              Provide your details below to unlock your role-specific skill assessments.
            </p>
          </div>

          {error && (
            <div className="mb-lg" style={{
              padding: '12px 16px',
              background: 'rgba(239, 68, 68, 0.1)',
              color: 'var(--danger-color)',
              borderRadius: '12px',
              textAlign: 'center',
              fontSize: '0.9rem',
              fontWeight: 600,
              border: '1px solid rgba(239, 68, 68, 0.25)'
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-lg">

            {/* Section 1: Position Track Selection */}
            <section>
              <label style={{ ...labelStyle, marginBottom: '10px', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                1. Select Application Track <span style={{ color: 'var(--danger-color)' }}>*</span>
              </label>
              <div className="grid grid-cols-2 gap-sm">
                {[
                  {
                    value: 'Agent',
                    title: 'BPO / Customer Support Agent',
                    subtitle: '3 Modules: Typing Speed, BPO Knowledge & Personality Profile',
                    icon: Headphones,
                    color: '#2563EB'
                  },
                  {
                    value: 'Web Developer',
                    title: 'Full-Stack Web Developer',
                    subtitle: '1 Module: 45-Minute Practical Bug-Fix & Code Audit',
                    icon: Code,
                    color: '#0EA5E9'
                  }
                ].map((track) => {
                  const Icon = track.icon;
                  const isSelected = formData.applied_position === track.value;
                  return (
                    <button
                      key={track.value}
                      type="button"
                      onClick={() => handleSelectPosition(track.value)}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '14px',
                        padding: '16px',
                        borderRadius: '14px',
                        border: isSelected ? `2px solid ${track.color}` : '1px solid var(--border-strong)',
                        background: isSelected ? `${track.color}12` : 'var(--bg-subtle)',
                        textAlign: 'left',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        fontFamily: 'inherit',
                        position: 'relative'
                      }}
                    >
                      <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '10px',
                        background: `${track.color}18`,
                        color: track.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}>
                        <Icon size={20} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                          <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-main)' }}>
                            {track.title}
                          </span>
                          {isSelected && <CheckCircle2 size={17} style={{ color: track.color, flexShrink: 0 }} />}
                        </div>
                        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px', lineHeight: 1.45 }}>
                          {track.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Section 2: Personal Info */}
            <section>
              <label style={{ ...labelStyle, marginBottom: '12px', fontSize: '0.9rem', color: 'var(--text-main)', borderTop: '1px solid var(--border-color)', paddingTop: '18px' }}>
                2. Personal &amp; Contact Information
              </label>
              <div className="grid grid-cols-2 gap-md">
                <div>
                  <label style={labelStyle}>First Name <span style={{ color: 'var(--danger-color)' }}>*</span></label>
                  <input type="text" name="first_name" placeholder="Juan" required className="input-field" value={formData.first_name} onChange={handleChange} />
                </div>
                <div>
                  <label style={labelStyle}>Last Name <span style={{ color: 'var(--danger-color)' }}>*</span></label>
                  <input type="text" name="last_name" placeholder="Dela Cruz" required className="input-field" value={formData.last_name} onChange={handleChange} />
                </div>
                <div className="col-span-2">
                  <label style={labelStyle}>Email Address <span style={{ color: 'var(--danger-color)' }}>*</span></label>
                  <input type="email" name="email" placeholder="juan.delacruz@example.com" required className="input-field" value={formData.email} onChange={handleChange} />
                </div>
                <div>
                  <label style={labelStyle}>Contact Number</label>
                  <input type="tel" name="phone_number" placeholder="+63 9XX XXX XXXX" className="input-field" value={formData.phone_number} onChange={handleChange} />
                </div>
                <div>
                  <label style={labelStyle}>City / Address</label>
                  <input type="text" name="address" placeholder="Metro Manila, Philippines" className="input-field" value={formData.address} onChange={handleChange} />
                </div>
              </div>
            </section>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary mt-xs"
              style={{ width: '100%', padding: '15px', fontSize: '1.02rem', borderRadius: '12px' }}
            >
              <span>{loading ? 'Submitting Application...' : 'Complete Registration & Start Assessments'}</span>
              <Send size={18} />
            </button>
          </form>

          <div style={{
            marginTop: '24px',
            borderTop: '1px solid var(--border-color)',
            paddingTop: '18px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px'
          }}>
            <p className="text-muted" style={{ fontSize: '0.9rem', margin: 0 }}>
              Already registered your application?{' '}
              <Link to="/login" className="text-primary" style={{ fontWeight: 700 }}>
                Sign In Here
              </Link>
            </p>

            <Link
              to="/"
              style={{
                fontSize: '0.86rem',
                color: 'var(--text-muted)',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontWeight: 600
              }}
            >
              <ArrowLeft size={14} /> Return to Homepage
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
