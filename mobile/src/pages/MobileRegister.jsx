import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { User, Mail, Phone, MapPin, Briefcase, Send, CheckCircle2, ArrowRight, ArrowLeft } from 'lucide-react';

export default function MobileRegister() {
  const navigate = useNavigate();
  const location = useLocation();
  const homePath = location.pathname.startsWith('/mobile') ? '/mobile' : '/';
  const loginPath = location.pathname.startsWith('/mobile') ? '/mobile/login' : '/login';
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone_number: '',
    address: '',
    applied_position: 'Agent'
  });

  const positions = [
    'Agent',
    'Web Developer'
  ];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/backend/api/public/register_applicant.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await response.json();

      if (response.ok || response.status === 201) {
        // Automatically store session for smooth smartphone onboarding
        if (data.applicant_id) {
          localStorage.setItem('applicant_id', data.applicant_id);
          localStorage.setItem('applicant_name', data.first_name || formData.first_name);
          localStorage.setItem('applicant_position', data.applied_position || formData.applied_position || 'Agent');
        }
        const targetPath = location.pathname.startsWith('/mobile') ? '/mobile/dashboard' : '/dashboard';
        navigate(targetPath);
      } else {
        setError(data.message || 'Error registering application.');
      }
    } catch (err) {
      console.error('Registration error:', err);
      setError('Cannot connect to recruitment server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

      {/* Top Header / Back to Home navigation */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '2px 4px 6px' }}>
        <Link
          to={homePath}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            color: 'var(--mobile-muted, #94A3B8)',
            fontSize: '0.82rem',
            fontWeight: 600,
            textDecoration: 'none',
            padding: '6px 12px',
            borderRadius: '10px',
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid var(--mobile-card-border, rgba(255, 255, 255, 0.1))'
          }}
        >
          <ArrowLeft size={15} />
          <span>Back to Home</span>
        </Link>

        <Link
          to={homePath}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', color: 'inherit' }}
        >
          <div style={{
            width: '26px',
            height: '26px',
            borderRadius: '7px',
            overflow: 'hidden',
            boxShadow: '0 2px 8px rgba(59, 130, 246, 0.3)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            background: '#ffffff',
            flexShrink: 0
          }}>
            <img src="/img/logo.jpg" alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <span style={{ fontSize: '0.92rem', fontWeight: 800 }}>Hire<span style={{ color: '#EF4444' }}>Impact</span></span>
        </Link>
      </div>

      {/* Header Info */}
      <div style={{ textAlign: 'center', padding: '4px 0 2px' }}>
        <h1 style={{ fontSize: '1.45rem', fontWeight: 800, margin: '0 0 6px', letterSpacing: '-0.3px' }}>
          Fast-Track <span style={{ color: '#60A5FA' }}>Application</span>
        </h1>
        <p style={{ color: 'var(--mobile-muted)', fontSize: '0.82rem', margin: 0, lineHeight: 1.4 }}>
          Enter your details below to unlock your skill assessments immediately.
        </p>
      </div>

      {error && (
        <div style={{
          padding: '12px 14px',
          borderRadius: '14px',
          background: 'rgba(239, 68, 68, 0.12)',
          border: '1px solid rgba(239, 68, 68, 0.25)',
          color: '#EF4444',
          fontSize: '0.82rem',
          textAlign: 'center',
          fontWeight: 600
        }}>
          {error}
        </div>
      )}

      {/* Registration Form Card */}
      <form onSubmit={handleSubmit} className="mobile-card" style={{ gap: '14px' }}>
        
        {/* Name Fields */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div className="mobile-input-group">
            <label className="mobile-label">First Name *</label>
            <input
              type="text"
              name="first_name"
              required
              placeholder="e.g. Maria"
              autoComplete="given-name"
              value={formData.first_name}
              onChange={handleChange}
              className="mobile-input"
            />
          </div>

          <div className="mobile-input-group">
            <label className="mobile-label">Last Name *</label>
            <input
              type="text"
              name="last_name"
              required
              placeholder="e.g. Santos"
              autoComplete="family-name"
              value={formData.last_name}
              onChange={handleChange}
              className="mobile-input"
            />
          </div>
        </div>

        {/* Email */}
        <div className="mobile-input-group">
          <label className="mobile-label">
            <Mail size={13} />
            <span>Email Address *</span>
          </label>
          <input
            type="email"
            name="email"
            required
            inputMode="email"
            placeholder="maria.santos@gmail.com"
            autoComplete="email"
            value={formData.email}
            onChange={handleChange}
            className="mobile-input"
          />
        </div>

        {/* Contact Number */}
        <div className="mobile-input-group">
          <label className="mobile-label">
            <Phone size={13} />
            <span>Contact Number</span>
          </label>
          <input
            type="tel"
            name="phone_number"
            inputMode="tel"
            placeholder="0917 123 4567"
            autoComplete="tel"
            value={formData.phone_number}
            onChange={handleChange}
            className="mobile-input"
          />
        </div>

        {/* Target Position */}
        <div className="mobile-input-group">
          <label className="mobile-label">
            <Briefcase size={13} />
            <span>Target Role</span>
          </label>
          <select
            name="applied_position"
            value={formData.applied_position}
            onChange={handleChange}
            className="mobile-input"
            style={{ cursor: 'pointer' }}
          >
            {positions.map((pos) => (
              <option key={pos} value={pos} style={{ background: '#0F172A', color: '#FFF' }}>
                {pos}
              </option>
            ))}
          </select>
        </div>

        {/* Location / City */}
        <div className="mobile-input-group">
          <label className="mobile-label">
            <MapPin size={13} />
            <span>Current City / Address</span>
          </label>
          <input
            type="text"
            name="address"
            placeholder="e.g. Quezon City / Metro Manila"
            value={formData.address}
            onChange={handleChange}
            className="mobile-input"
          />
        </div>

        {/* Submit Thumb Button */}
        <button
          type="submit"
          disabled={loading}
          className="mobile-btn mobile-btn-primary"
          style={{ marginTop: '6px' }}
        >
          {loading ? (
            <span>Creating Profile...</span>
          ) : (
            <>
              <span>Continue to Skill Tests</span>
              <ArrowRight size={18} />
            </>
          )}
        </button>

        <div style={{ textAlign: 'center', marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--mobile-muted)' }}>
            Already have an active application?{' '}
            <Link to={loginPath} style={{ color: '#60A5FA', fontWeight: 700, textDecoration: 'none' }}>
              Sign In Here
            </Link>
          </span>

          <Link
            to={homePath}
            style={{
              fontSize: '0.76rem',
              color: 'var(--mobile-muted)',
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px'
            }}
          >
            <ArrowLeft size={13} /> Back to Homepage
          </Link>
        </div>
      </form>

    </div>
  );
}
