import React, { useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { Download, Search, UserCheck, ShieldAlert, Users, Eye } from 'lucide-react';

export default function PersonalityResults() {
  const [data, setData] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/backend/api/admin/get_personality_results.php')
      .then(res => res.json())
      .then(d => setData(d.data || []))
      .catch(e => console.error(e));
  }, []);

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Personality Assessment Results", 14, 15);
    doc.autoTable({
      head: [['Applicant', 'Email', 'Overall Match', 'Stress Tolerance', 'Teamwork', 'Detail-Oriented', 'Date Taken']],
      body: data.map(row => [
        `${row.first_name} ${row.last_name}`,
        row.email,
        `${row.overall_score}%`,
        row.stress_tolerance_score != null ? `${row.stress_tolerance_score}%` : '—',
        row.teamwork_score != null ? `${row.teamwork_score}%` : '—',
        row.detail_oriented_score != null ? `${row.detail_oriented_score}%` : '—',
        new Date(row.completed_at).toLocaleString()
      ]),
      startY: 20
    });
    doc.save('personality_test_results.pdf');
  };

  const filtered = data.filter(r => {
    const q = search.toLowerCase();
    const name = `${r.first_name} ${r.last_name}`.toLowerCase();
    const email = (r.email || '').toLowerCase();
    return name.includes(q) || email.includes(q);
  });

  // Compute Summary KPIs
  const totalCount = data.length;
  const avgOverall = totalCount > 0
    ? Math.round(data.reduce((sum, r) => sum + (Number(r.overall_score) || 0), 0) / totalCount)
    : 0;
  const avgStress = totalCount > 0
    ? Math.round(data.reduce((sum, r) => sum + (Number(r.stress_tolerance_score) || 0), 0) / totalCount)
    : 0;
  const avgTeamwork = totalCount > 0
    ? Math.round(data.reduce((sum, r) => sum + (Number(r.teamwork_score) || 0), 0) / totalCount)
    : 0;

  const renderSubScore = (score, color) => {
    if (score == null) return <span style={{ color: 'var(--text-muted)' }}>—</span>;
    const val = Number(score) || 0;
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '115px' }}>
        <span style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--text-main)', width: '36px' }}>{val}%</span>
        <div style={{ flex: 1, height: '6px', borderRadius: '999px', background: 'var(--bg-subtle)', overflow: 'hidden', maxWidth: '68px' }}>
          <div style={{ width: `${Math.min(100, val)}%`, height: '100%', background: color, borderRadius: '999px' }} />
        </div>
      </div>
    );
  };

  return (
    <div className="animate-reveal">
      <div className="admin-header-bar flex justify-between items-center mb-lg" style={{ flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 className="admin-page-title text-gradient" style={{ fontSize: '2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <UserCheck size={28} style={{ color: '#F59E0B' }} /> Personality Assessment Results
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>
            Behavioral alignment across cultural fit, stress tolerance, teamwork, and detail-orientation dimensions.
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
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.12)', color: '#F59E0B', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <UserCheck size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.73rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Total Profiles</div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-main)' }}>{totalCount}</div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '18px 20px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.12)', color: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Eye size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.73rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Avg Overall Fit</div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#10B981' }}>{avgOverall}%</div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '18px 20px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(244, 63, 94, 0.12)', color: '#F43F5E', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <ShieldAlert size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.73rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Avg Stress Tolerance</div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-main)' }}>{avgStress}%</div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '18px 20px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(14, 165, 233, 0.12)', color: '#0EA5E9', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Users size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.73rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Avg Teamwork Score</div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-main)' }}>{avgTeamwork}%</div>
          </div>
        </div>
      </div>

      <div className="glass-panel" style={{ overflowX: 'auto', borderRadius: '18px' }}>
        <table className="enterprise-table">
          <thead>
            <tr>
              <th>Applicant</th>
              <th>Overall Match</th>
              <th>Stress Tolerance</th>
              <th>Teamwork</th>
              <th>Detail-Oriented</th>
              <th>Date Completed</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(row => (
              <tr key={row.id}>
                <td>
                  <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>
                    {row.first_name} {row.last_name}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{row.email}</div>
                </td>
                <td>
                  <span className="pill" style={{ background: 'rgba(245, 158, 11, 0.12)', color: '#D97706', border: '1px solid rgba(245, 158, 11, 0.25)', fontWeight: 700 }}>
                    {row.overall_score}% Match
                  </span>
                </td>
                <td>{renderSubScore(row.stress_tolerance_score, '#F43F5E')}</td>
                <td>{renderSubScore(row.teamwork_score, '#0EA5E9')}</td>
                <td>{renderSubScore(row.detail_oriented_score, '#10B981')}</td>
                <td style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                  {new Date(row.completed_at).toLocaleString()}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan="6" style={{ padding: '64px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No personality assessment results found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
