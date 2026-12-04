import React, { useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { Download, Search, Briefcase, CheckCircle2, Award, BarChart3, AlertTriangle } from 'lucide-react';

export default function BPOResults() {
  const [data, setData] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/backend/api/admin/get_bpo_results.php')
      .then(res => res.json())
      .then(d => setData(d.data || []))
      .catch(e => console.error(e));
  }, []);

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("BPO Knowledge Test Results", 14, 15);
    doc.autoTable({
      head: [['Applicant', 'Email', 'Correct Answers', 'Score (%)', 'Status', 'Date Taken']],
      body: data.map(row => {
        const pct = parseFloat(row.score_percentage) || 0;
        return [
          `${row.first_name} ${row.last_name}`,
          row.email,
          row.correct_answers != null && row.total_questions != null ? `${row.correct_answers} / ${row.total_questions}` : '—',
          `${pct}%`,
          pct >= 70 ? 'PASSED' : 'REVIEW',
          new Date(row.completed_at).toLocaleString()
        ];
      }),
      startY: 20
    });
    doc.save('bpo_test_results.pdf');
  };

  const filtered = data.filter(r => {
    const q = search.toLowerCase();
    const name = `${r.first_name} ${r.last_name}`.toLowerCase();
    const email = (r.email || '').toLowerCase();
    return name.includes(q) || email.includes(q);
  });

  // Compute KPI metrics
  const totalCount = data.length;
  const avgScore = totalCount > 0
    ? (data.reduce((sum, r) => sum + (parseFloat(r.score_percentage) || 0), 0) / totalCount).toFixed(1)
    : '0.0';
  const passedCount = data.filter(r => (parseFloat(r.score_percentage) || 0) >= 70).length;
  const passRate = totalCount > 0 ? Math.round((passedCount / totalCount) * 100) : 0;
  const highestScore = totalCount > 0
    ? Math.max(...data.map(r => parseFloat(r.score_percentage) || 0))
    : 0;

  return (
    <div className="animate-reveal">
      <div className="admin-header-bar flex justify-between items-center mb-lg" style={{ flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 className="admin-page-title text-gradient" style={{ fontSize: '2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Briefcase size={28} style={{ color: '#0EA5E9' }} /> BPO Knowledge Test Results
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>
            Candidate scores on customer service, communication scenarios, and BPO operational aptitude.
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
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(14, 165, 233, 0.12)', color: '#0EA5E9', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Briefcase size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.73rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Total Submissions</div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-main)' }}>{totalCount}</div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '18px 20px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(59, 130, 246, 0.12)', color: 'var(--accent-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <BarChart3 size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.73rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Average Score</div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-main)' }}>{avgScore}%</div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '18px 20px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.12)', color: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <CheckCircle2 size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.73rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Pass Rate (≥ 70%)</div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#10B981' }}>{passRate}% <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>({passedCount}/{totalCount})</span></div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '18px 20px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.12)', color: '#F59E0B', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Award size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.73rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Highest Score</div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-main)' }}>{highestScore}%</div>
          </div>
        </div>
      </div>

      <div className="glass-panel" style={{ overflowX: 'auto', borderRadius: '18px' }}>
        <table className="enterprise-table">
          <thead>
            <tr>
              <th>Applicant</th>
              <th>Correct Answers</th>
              <th>Score Percentage</th>
              <th>Qualification Status</th>
              <th>Date Completed</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(row => {
              const pct = parseFloat(row.score_percentage) || 0;
              const passed = pct >= 70;
              return (
                <tr key={row.id}>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>
                      {row.first_name} {row.last_name}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{row.email}</div>
                  </td>
                  <td>
                    {row.correct_answers != null && row.total_questions != null ? (
                      <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>
                        {row.correct_answers} <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>/ {row.total_questions}</span>
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)' }}>—</span>
                    )}
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: '150px' }}>
                      <span className="pill" style={{ background: 'rgba(14, 165, 233, 0.12)', color: '#0284C7', border: '1px solid rgba(14, 165, 233, 0.25)', fontWeight: 700 }}>
                        {pct}%
                      </span>
                      <div style={{ flex: 1, height: '6px', borderRadius: '999px', background: 'var(--bg-subtle)', overflow: 'hidden', maxWidth: '80px' }}>
                        <div style={{ width: `${Math.min(100, pct)}%`, height: '100%', background: passed ? '#10B981' : '#F59E0B', borderRadius: '999px' }} />
                      </div>
                    </div>
                  </td>
                  <td>
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '4px 10px',
                      borderRadius: '999px',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      background: passed ? 'rgba(16, 185, 129, 0.12)' : 'rgba(245, 158, 11, 0.12)',
                      color: passed ? '#10B981' : '#D97706',
                      border: `1px solid ${passed ? 'rgba(16, 185, 129, 0.28)' : 'rgba(245, 158, 11, 0.28)'}`
                    }}>
                      {passed ? <CheckCircle2 size={13} /> : <AlertTriangle size={13} />}
                      {passed ? 'Passed (≥70%)' : 'Review (<70%)'}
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
                <td colSpan="5" style={{ padding: '64px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No BPO test results found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
