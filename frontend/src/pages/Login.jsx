import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { LogIn, ArrowLeft, Mail, ShieldCheck } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';

export default function Login() {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: ''
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/backend/api/public/login_applicant.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData })
      });
      let data = {};
      try {
        data = await response.json();
      } catch (_err) {
        // Fallback if response is empty or non-JSON
      }

      if (response.ok) {
        if (data.role === 'admin') {
          localStorage.setItem('adminToken', data.token);
          if (data.email) {
            localStorage.setItem('adminEmail', data.email);
          } else {
            localStorage.setItem('adminEmail', formData.email);
          }
          window.location.href = '/admin';
        } else {
          localStorage.setItem('applicant_id', String(data.applicant_id));
          localStorage.setItem('applicant_name', String(data.first_name || 'Applicant'));
          localStorage.setItem('applicant_position', String(data.applied_position || 'Agent'));
          window.location.href = '/dashboard';
        }
      } else {
        setError(data.message || 'Error logging in');
      }
    } catch (err) {
      console.error('Error:', err);
      setError('Error connecting to backend.');
    } finally {
      setLoading(false);
    }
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
      {/* Ambient Orbs */}
      <div style={{ position: 'absolute', top: '8%', left: '15%', width: '420px', height: '420px', background: 'radial-gradient(circle, rgba(37,99,235,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '8%', right: '15%', width: '460px', height: '460px', background: 'radial-gradient(circle, rgba(225,29,72,0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ maxWidth: '460px', width: '100%', position: 'relative', zIndex: 10 }}>
        {/* Top Bar outside card */}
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

        {/* Main Card */}
        <div className="glass-panel animate-scale-up" style={{
          width: '100%',
          padding: '36px 32px',
          borderRadius: '24px'
        }}>
          <div className="flex justify-center mb-md">
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '16px',
              background: 'rgba(37, 99, 235, 0.12)',
              border: '1px solid rgba(37, 99, 235, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent-blue)'
            }}>
              <ShieldCheck size={28} />
            </div>
          </div>

          <h2 className="mb-xs text-center" style={{ fontSize: '1.75rem', color: 'var(--text-main)' }}>
            Sign In to Portal
          </h2>
          <p className="text-muted text-center mb-lg" style={{ fontSize: '0.92rem', lineHeight: 1.6 }}>
            Enter your registered email address to resume your assessments or access the admin workspace.
          </p>

          {error && (
            <div className="mb-md" style={{
              padding: '12px 16px',
              background: 'rgba(239, 68, 68, 0.1)',
              color: 'var(--danger-color)',
              borderRadius: '12px',
              textAlign: 'center',
              fontSize: '0.88rem',
              fontWeight: 600,
              border: '1px solid rgba(239, 68, 68, 0.25)'
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-md">
            <div>
              <label style={{
                display: 'block',
                marginBottom: '8px',
                fontSize: '0.86rem',
                fontWeight: 600,
                color: 'var(--text-secondary)'
              }}>
                Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={17} style={{
                  position: 'absolute',
                  left: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                  pointerEvents: 'none'
                }} />
                <input
                  type="email"
                  name="email"
                  required
                  className="input-field"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@example.com"
                  style={{ paddingLeft: '42px' }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary mt-xs"
              style={{ width: '100%', padding: '14px', fontSize: '1rem', borderRadius: '12px' }}
            >
              <span>{loading ? 'Authenticating...' : 'Continue to Portal'}</span>
              <LogIn size={18} />
            </button>
          </form>

          <div style={{
            marginTop: '28px',
            borderTop: '1px solid var(--border-color)',
            paddingTop: '20px',
            textAlign: 'center'
          }}>
            <p className="text-muted" style={{ fontSize: '0.9rem', margin: 0 }}>
              New candidate?{' '}
              <Link to="/register" className="text-primary" style={{ fontWeight: 700 }}>
                Create Candidate Profile
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
