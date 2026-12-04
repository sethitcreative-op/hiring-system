import React, { useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { Download, Search, Keyboard, Gauge, Award, CheckCircle2, AlertCircle } from 'lucide-react';

export default function TypingResults() {
  const [data, setData] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/backend/api/admin/get_typing_results.php')
      .then(res => res.json())
      .then(d => setData(d.data || []))
      .catch(e => console.error(e));
  }, []);

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Typing Speed & Accuracy Results", 14, 15);
    doc.autoTable({
      head: [['Applicant', 'Email', 'WPM Score', 'Accuracy', 'Errors', 'Date Taken']],
      body: data.map(row => [
        `${row.first_name} ${row.last_name}`,
        row.email,
        `${row.wpm_score} WPM`,
        row.accuracy != null ? `${parseFloat(row.accuracy).toFixed(1)}%` : '—',
        row.errors != null ? String(row.errors) : '0',
        new Date(row.completed_at).toLocaleString()
      ]),
      startY: 20
    });
    doc.save('typing_test_results.pdf');
  };

  const filtered = data.filter(r => {
    const q = search.toLowerCase();
    const name = `${r.first_name} ${r.last_name}`.toLowerCase();
    const email = (r.email || '').toLowerCase();
    return name.includes(q) || email.includes(q);
  });

  // Compute Summary KPIs
  const totalCount = data.length;
  const avgWpm = totalCount > 0
    ? Math.round(data.reduce((sum, r) => sum + (Number(r.wpm_score) || 0), 0) / totalCount)
    : 0;
  const maxWpm = totalCount > 0
    ? Math.max(...data.map(r => Number(r.wpm_score) || 0))
    : 0;
  const avgAccuracy = totalCount > 0
    ? (data.reduce((sum, r) => sum + (parseFloat(r.accuracy) || 0), 0) / totalCount).toFixed(1)
    : '0.0';

  const getTierBadge = (wpm) => {
    const score = Number(wpm) || 0;
    if (score >= 50) {
      return { label: 'High Speed', color: '#10B981', bg: 'rgba(16, 185, 129, 0.12)', border: 'rgba(16, 185, 129, 0.28)' };
    }
    if (score >= 35) {
      return { label: 'Proficient', color: '#0EA5E9', bg: 'rgba(14, 165, 233, 0.12)', border: 'rgba(14, 165, 233, 0.28)' };
    }
    return { label: 'Developing', color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.12)', border: 'rgba(245, 158, 11, 0.28)' };
  };

  return (
    <div className="animate-reveal">
      <div className="admin-header-bar flex justify-between items-center mb-lg" style={{ flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 className="admin-page-title text-gradient" style={{ fontSize: '2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Keyboard size={28} style={{ color: '#F43F5E' }} /> Typing Speed Results
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>
            Words per minute (WPM), keystroke accuracy percentage, error count, and proficiency benchmarks.
          </p>
        </div>

        <div className="admin-header-actions" style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <div className="admin-search-box" style={{ position: 'relative', width: '240px' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="Search candidate..." 
              value={search} 
              onChange={e => setSearch(e.target.value)}
              className="input-field"
              style={{
                padding: '9px 12px 9px 36px',
                borderRadius: '12px',
                fontSize: '0.88rem'
              }}
            />
          </div>
          <button 
            onClick={exportPDF} 
            className="btn btn-outline flex items-center gap-xs" 
            style={{ padding: '9px 18px', fontSize: '0.88rem', borderRadius: '12px' }}
          >
            <Download size={16} /> Export PDF
          </button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '22px' }}>
        <div className="glass-panel" style={{ padding: '18px 20px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(244, 63, 94, 0.12)', color: '#F43F5E', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Keyboard size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.73rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Total Submissions</div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-main)' }}>{totalCount}</div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '18px 20px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(14, 165, 233, 0.12)', color: '#0EA5E9', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Gauge size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.73rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Average Speed</div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-main)' }}>{avgWpm} <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>WPM</span></div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '18px 20px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.12)', color: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Award size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.73rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Highest Speed</div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#10B981' }}>{maxWpm} <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>WPM</span></div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '18px 20px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(139, 92, 246, 0.12)', color: '#8B5CF6', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <CheckCircle2 size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.73rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Average Accuracy</div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-main)' }}>{avgAccuracy}%</div>
          </div>
        </div>
      </div>

      <div className="glass-panel" style={{ overflowX: 'auto', borderRadius: '18px' }}>
        <table className="enterprise-table">
          <thead>
            <tr>
              <th>Applicant</th>
              <th>Speed (WPM)</th>
              <th>Accuracy</th>
              <th>Errors</th>
              <th>Proficiency Tier</th>
              <th>Date Completed</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(row => {
              const wpm = Number(row.wpm_score) || 0;
              const acc = row.accuracy != null ? parseFloat(row.accuracy).toFixed(1) : null;
              const errs = row.errors != null ? Number(row.errors) : 0;
              const tier = getTierBadge(wpm);
              const barPct = Math.min(100, Math.round((wpm / 80) * 100));

              return (
                <tr key={row.id}>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>
                      {row.first_name} {row.last_name}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{row.email}</div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: '140px' }}>
                      <span className="pill" style={{ background: 'rgba(244, 63, 94, 0.12)', color: '#F43F5E', border: '1px solid rgba(244, 63, 94, 0.25)', fontWeight: 700 }}>
                        {wpm} WPM
                      </span>
                      <div style={{ flex: 1, height: '6px', borderRadius: '999px', background: 'var(--bg-subtle)', overflow: 'hidden', maxWidth: '80px' }}>
                        <div style={{ width: `${barPct}%`, height: '100%', background: '#F43F5E', borderRadius: '999px' }} />
                      </div>
                    </div>
                  </td>
                  <td>
                    {acc !== null ? (
                      <span style={{ fontWeight: 700, color: parseFloat(acc) >= 95 ? '#10B981' : parseFloat(acc) >= 85 ? 'var(--text-main)' : '#F59E0B' }}>
                        {acc}%
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)' }}>—</span>
                    )}
                  </td>
                  <td>
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '0.84rem',
                      fontWeight: 600,
                      color: errs === 0 ? '#10B981' : errs <= 5 ? 'var(--text-secondary)' : '#EF4444'
                    }}>
                      {errs > 5 && <AlertCircle size={13} />}
                      {errs} {errs === 1 ? 'error' : 'errors'}
                    </span>
                  </td>
                  <td>
                    <span style={{
                      padding: '4px 10px',
                      borderRadius: '999px',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      background: tier.bg,
                      color: tier.color,
                      border: `1px solid ${tier.border}`
                    }}>
                      {tier.label}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                    {new Date(row.completed_at).toLocaleString()}
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan="6" style={{ padding: '64px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No typing test results found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
