import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { 
  Download, Search, Code, Eye, X, Clock, CheckCircle2, 
  AlertTriangle, Check, RefreshCw, Activity, Lock,
  Radio
} from 'lucide-react';

export default function CodingResults() {
  const [data, setData] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    live_in_progress: 0,
    timed_out: 0,
    completed_on_time: 0,
    completed_overtime: 0,
    completed_total: 0
  });
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'live', 'timed_out', 'completed'
  const [isLivePolling, setIsLivePolling] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  const pollIntervalRef = useRef(null);

  const fetchResults = async (showLoadingSpinner = false) => {
    if (showLoadingSpinner) setIsRefreshing(true);
    try {
      const res = await fetch('/backend/api/admin/get_coding_results.php');
      const json = await res.json();
      if (json && Array.isArray(json.data)) {
        setData(json.data);
        if (json.summary) {
          setSummary(json.summary);
        }
        setLastUpdated(new Date());

        setSelectedSubmission(prev => {
          if (!prev) return null;
          const fresh = json.data.find(r => r.applicant_id === prev.applicant_id);
          if (!fresh) return prev;
          let parsedMeta = {};
          try {
            parsedMeta = typeof fresh.submitted_code === 'string' ? JSON.parse(fresh.submitted_code) : (fresh.submitted_code || {});
          } catch {
            parsedMeta = {};
          }
          return { ...fresh, parsedMeta };
        });
      }
    } catch (e) {
      console.error('Failed to fetch coding results:', e);
    } finally {
      if (showLoadingSpinner) {
        setTimeout(() => setIsRefreshing(false), 400);
      }
    }
  };

  useEffect(() => {
    fetchResults(true);

    if (isLivePolling) {
      pollIntervalRef.current = setInterval(() => {
        fetchResults(false);
      }, 3500);
    }

    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
    };
  }, [isLivePolling]);

  const formatTime = (seconds) => {
    const safeSec = Math.max(0, Math.floor(seconds || 0));
    const mins = Math.floor(safeSec / 60);
    const secs = safeSec % 60;
    return `${mins}m ${String(secs).padStart(2, '0')}s`;
  };

  const formatOvertime = (seconds) => {
    const overtime = Math.max(0, seconds - 2700);
    const mins = Math.floor(overtime / 60);
    const secs = overtime % 60;
    return `+${mins}m ${String(secs).padStart(2, '0')}s`;
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Web Developer Practical Assessment Results (Real-Time Report)", 14, 15);
    doc.autoTable({
      head: [['Applicant', 'Email', 'Status', 'Time Elapsed (45m Limit)', 'Overtime Exceeded', 'Checklist Verified', 'Completed / Last Active']],
      body: data.map(row => {
        let meta = {};
        try {
          meta = typeof row.submitted_code === 'string' ? JSON.parse(row.submitted_code) : (row.submitted_code || {});
        } catch {
          meta = {};
        }
        const checklistObj = meta.checklist || {};
        const checkedCount = Object.values(checklistObj).filter(Boolean).length;
        const isEx = row.is_time_exceeded || row.time_spent_seconds >= 2700;

        let statusText = 'COMPLETED (ON TIME)';
        if (row.assessment_status === 'in_progress') statusText = 'LIVE: IN PROGRESS';
        else if (row.assessment_status === 'time_out') statusText = 'RAN OUT OF TIME (LOCKED)';
        else if (isEx) statusText = 'COMPLETED (OVERTIME)';

        return [
          `${row.first_name} ${row.last_name}`,
          row.email,
          statusText,
          formatTime(row.time_spent_seconds),
          isEx ? formatOvertime(row.time_spent_seconds) : 'None (On Time)',
          `${checkedCount} of 4 items`,
          row.completed_at ? new Date(row.completed_at).toLocaleString() : 'Currently Active'
        ];
      }),
      startY: 20
    });
    doc.save('web_developer_practical_assessment_results.pdf');
  };

  // Filter by Tab and Search Query
  const filtered = data.filter(r => {
    const q = search.toLowerCase();
    const name = `${r.first_name} ${r.last_name}`.toLowerCase();
    const email = (r.email || '').toLowerCase();
    const matchesSearch = name.includes(q) || email.includes(q);

    if (!matchesSearch) return false;

    if (activeTab === 'live') {
      return r.assessment_status === 'in_progress';
    }
    if (activeTab === 'timed_out') {
      return r.assessment_status === 'time_out' || (r.is_time_exceeded && r.assessment_status === 'completed_overtime');
    }
    if (activeTab === 'completed') {
      return r.assessment_status === 'completed' || r.assessment_status === 'completed_overtime';
    }
    return true;
  });

  return (
    <div className="animate-reveal">
      {/* ── HEADER BAR ────────────────────────────────────── */}
      <div className="admin-header-bar flex justify-between items-center mb-md" style={{ flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 className="admin-page-title text-gradient" style={{ fontSize: '2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Code size={28} style={{ color: '#0284C7' }} /> Developer Assessment Real-Time Tracker
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>
            Live applicant monitoring &amp; audited bug-fix results (45-minute timed challenge).
          </p>
        </div>

        <div className="admin-header-actions" style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          {/* Live Sync Status Pill */}
          <button
            onClick={() => setIsLivePolling(prev => !prev)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 14px',
              borderRadius: '12px',
              border: `1px solid ${isLivePolling ? 'rgba(16, 185, 129, 0.35)' : 'var(--border-strong)'}`,
              background: isLivePolling ? 'rgba(16, 185, 129, 0.12)' : 'var(--bg-subtle)',
              color: isLivePolling ? '#10B981' : 'var(--text-muted)',
              fontSize: '0.82rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            title={isLivePolling ? "Click to pause real-time sync" : "Click to enable real-time sync"}
          >
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: isLivePolling ? '#10B981' : 'var(--text-muted)',
              boxShadow: isLivePolling ? '0 0 8px #10B981' : 'none'
            }} className={isLivePolling ? "animate-pulse" : ""} />
            {isLivePolling ? 'Live Tracker Active' : 'Live Sync Paused'}
          </button>

          {/* Manual Refresh Button */}
          <button
            onClick={() => fetchResults(true)}
            disabled={isRefreshing}
            className="btn btn-outline"
            style={{ padding: '8px 14px', fontSize: '0.85rem', borderRadius: '12px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <RefreshCw size={14} className={isRefreshing ? "animate-spin" : ""} />
            Refresh
          </button>

          {/* Search Box */}
          <div className="admin-search-box" style={{ position: 'relative', width: '220px' }}>
            <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="Search candidate..." 
              value={search} 
              onChange={e => setSearch(e.target.value)}
              className="input-field"
              style={{
                padding: '8px 12px 8px 34px',
                borderRadius: '12px',
                fontSize: '0.85rem'
              }}
            />
          </div>

          {/* Export PDF */}
          <button 
            onClick={exportPDF} 
            className="btn btn-outline flex items-center gap-xs" 
            style={{ padding: '8px 16px', fontSize: '0.85rem', borderRadius: '12px' }}
          >
            <Download size={15} /> Export PDF
          </button>
        </div>
      </div>

      {/* ── KPI METRIC CARDS ──────────────────────────────── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
        gap: '16px',
        marginBottom: '20px'
      }}>
        {/* Total Candidates */}
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderRadius: '16px',
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          boxShadow: 'var(--shadow-card)'
        }}>
          <div style={{
            width: '42px', height: '42px', borderRadius: '12px',
            background: 'rgba(14, 165, 233, 0.14)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#0284C7'
          }}>
            <Code size={22} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>
              Total Candidates
            </div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-main)' }}>
              {summary.total}
            </div>
          </div>
        </div>

        {/* Live Active Candidates */}
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          borderRadius: '16px',
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          boxShadow: 'var(--shadow-card)'
        }}>
          <div style={{
            width: '42px', height: '42px', borderRadius: '12px',
            background: 'rgba(16, 185, 129, 0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#10B981'
          }}>
            <Radio size={22} className={summary.live_in_progress > 0 ? "animate-pulse" : ""} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#10B981', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 }}>
              Live In Progress
            </div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#10B981' }}>
              {summary.live_in_progress}
            </div>
          </div>
        </div>

        {/* Timed Out / Exceeded Limit */}
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          borderRadius: '16px',
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          boxShadow: 'var(--shadow-card)'
        }}>
          <div style={{
            width: '42px', height: '42px', borderRadius: '12px',
            background: 'rgba(239, 68, 68, 0.14)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#EF4444'
          }}>
            <AlertTriangle size={22} className={summary.timed_out > 0 ? "animate-pulse" : ""} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#EF4444', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 }}>
              Ran Out of Time
            </div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#EF4444' }}>
              {summary.timed_out + summary.completed_overtime}
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '6px', fontWeight: 500 }}>
                ({summary.timed_out} live / {summary.completed_overtime} completed)
              </span>
            </div>
          </div>
        </div>

        {/* Completed On Time */}
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid rgba(59, 130, 246, 0.28)',
          borderRadius: '16px',
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          boxShadow: 'var(--shadow-card)'
        }}>
          <div style={{
            width: '42px', height: '42px', borderRadius: '12px',
            background: 'rgba(59, 130, 246, 0.14)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--accent-blue)'
          }}>
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--accent-blue)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 }}>
              Completed On Time
            </div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--accent-blue)' }}>
              {summary.completed_on_time}
            </div>
          </div>
        </div>
      </div>

      {/* ── FILTER TABS ───────────────────────────────────── */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        marginBottom: '16px',
        borderBottom: '1px solid var(--border-color)',
        paddingBottom: '12px',
        flexWrap: 'wrap'
      }}>
        <button
          onClick={() => setActiveTab('all')}
          style={{
            padding: '7px 16px',
            borderRadius: '10px',
            fontSize: '0.86rem',
            fontWeight: 700,
            cursor: 'pointer',
            border: activeTab === 'all' ? '1px solid #0284C7' : '1px solid transparent',
            background: activeTab === 'all' ? 'rgba(14, 165, 233, 0.14)' : 'transparent',
            color: activeTab === 'all' ? '#0284C7' : 'var(--text-muted)'
          }}
        >
          All Candidates ({data.length})
        </button>
        <button
          onClick={() => setActiveTab('live')}
          style={{
            padding: '7px 16px',
            borderRadius: '10px',
            fontSize: '0.86rem',
            fontWeight: 700,
            cursor: 'pointer',
            border: activeTab === 'live' ? '1px solid #10B981' : '1px solid transparent',
            background: activeTab === 'live' ? 'rgba(16, 185, 129, 0.14)' : 'transparent',
            color: activeTab === 'live' ? '#10B981' : 'var(--text-muted)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10B981' }} />
          Live In Progress ({summary.live_in_progress})
        </button>
        <button
          onClick={() => setActiveTab('timed_out')}
          style={{
            padding: '7px 16px',
            borderRadius: '10px',
            fontSize: '0.86rem',
            fontWeight: 700,
            cursor: 'pointer',
            border: activeTab === 'timed_out' ? '1px solid #EF4444' : '1px solid transparent',
            background: activeTab === 'timed_out' ? 'rgba(239, 68, 68, 0.14)' : 'transparent',
            color: activeTab === 'timed_out' ? '#EF4444' : 'var(--text-muted)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <AlertTriangle size={14} />
          Ran Out of Time ({summary.timed_out + summary.completed_overtime})
        </button>
        <button
          onClick={() => setActiveTab('completed')}
          style={{
            padding: '7px 16px',
            borderRadius: '10px',
            fontSize: '0.86rem',
            fontWeight: 700,
            cursor: 'pointer',
            border: activeTab === 'completed' ? '1px solid var(--accent-blue)' : '1px solid transparent',
            background: activeTab === 'completed' ? 'rgba(59, 130, 246, 0.14)' : 'transparent',
            color: activeTab === 'completed' ? 'var(--accent-blue)' : 'var(--text-muted)'
          }}
        >
          Completed Submissions ({summary.completed_total})
        </button>
      </div>

      {/* ── TABLE VIEW ────────────────────────────────────── */}
      <div className="glass-panel" style={{ overflowX: 'auto', borderRadius: '18px' }}>
        <table className="enterprise-table">
          <thead>
            <tr>
              <th>Applicant</th>
              <th>Assessment Status</th>
              <th>Real-Time Elapsed</th>
              <th>Checklist Status</th>
              <th>Activity / Completed</th>
              <th style={{ textAlign: 'center' }}>Live Monitoring</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ padding: '48px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No assessment submissions or active sessions matching the current filter.
                </td>
              </tr>
            ) : (
              filtered.map(row => {
                let parsedMeta = {};
                try {
                  parsedMeta = typeof row.submitted_code === 'string' ? JSON.parse(row.submitted_code) : (row.submitted_code || {});
                } catch {
                  parsedMeta = {};
                }

                const checklistObj = parsedMeta.checklist || {};
                const checkedCount = Object.values(checklistObj).filter(Boolean).length;
                const isExceeded = row.is_time_exceeded || row.time_spent_seconds >= 2700;
                const isLive = Boolean(row.is_live);
                const isTimedOut = row.assessment_status === 'time_out';
                const isCompletedOvertime = row.assessment_status === 'completed_overtime';

                return (
                  <tr 
                    key={row.id} 
                    style={{ 
                      background: isTimedOut ? 'rgba(239, 68, 68, 0.04)' : isLive ? 'rgba(16, 185, 129, 0.03)' : 'transparent'
                    }}
                  >
                    {/* Applicant Column */}
                    <td style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span>{row.first_name} {row.last_name}</span>
                        {isLive && (
                          <span style={{
                            fontSize: '0.68rem',
                            padding: '2px 6px',
                            borderRadius: '4px',
                            background: '#10B981',
                            color: '#fff',
                            fontWeight: 800,
                            letterSpacing: '0.04em'
                          }}>
                            LIVE
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 400 }}>{row.email}</div>
                    </td>

                    {/* Status Column */}
                    <td>
                      {isTimedOut ? (
                        <span className="pill" style={{
                          background: 'rgba(239, 68, 68, 0.14)',
                          color: '#EF4444',
                          border: '1px solid rgba(239, 68, 68, 0.35)',
                          fontWeight: 700,
                          fontSize: '0.8rem'
                        }}>
                          <AlertTriangle size={13} className="animate-pulse" />
                          Ran Out of Time
                        </span>
                      ) : row.assessment_status === 'in_progress' ? (
                        <span className="pill" style={{
                          background: 'rgba(16, 185, 129, 0.14)',
                          color: '#10B981',
                          border: '1px solid rgba(16, 185, 129, 0.35)',
                          fontWeight: 700,
                          fontSize: '0.8rem'
                        }}>
                          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10B981' }} className="animate-pulse" />
                          Taking Test Now
                        </span>
                      ) : isCompletedOvertime ? (
                        <span className="pill" style={{
                          background: 'rgba(245, 158, 11, 0.14)',
                          color: '#D97706',
                          border: '1px solid rgba(245, 158, 11, 0.35)',
                          fontWeight: 700,
                          fontSize: '0.8rem'
                        }}>
                          <AlertTriangle size={13} />
                          Completed (Overtime)
                        </span>
                      ) : (
                        <span className="pill" style={{
                          background: 'rgba(16, 185, 129, 0.14)',
                          color: '#10B981',
                          border: '1px solid rgba(16, 185, 129, 0.3)',
                          fontWeight: 700,
                          fontSize: '0.8rem'
                        }}>
                          <CheckCircle2 size={13} /> Completed
                        </span>
                      )}
                    </td>

                    {/* Time Elapsed Column */}
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Clock size={14} color={isExceeded ? "#EF4444" : "#0284C7"} />
                          <span style={{ fontWeight: 800, color: isExceeded ? "#EF4444" : "#0284C7", fontSize: '0.94rem' }}>
                            {formatTime(row.time_spent_seconds)}
                          </span>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>/ 45m</span>
                        </div>
                        {isExceeded && (
                          <span style={{ fontSize: '0.74rem', color: '#EF4444', fontWeight: 700 }}>
                            Exceeded by {formatOvertime(row.time_spent_seconds)}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Checklist Column */}
                    <td style={{ fontSize: '0.86rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {isExceeded ? (
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            color: '#EF4444',
                            fontWeight: 700,
                            fontSize: '0.8rem',
                            background: 'rgba(239, 68, 68, 0.12)',
                            padding: '2px 8px',
                            borderRadius: '6px'
                          }}>
                            <Lock size={12} /> Locked ({checkedCount}/4)
                          </span>
                        ) : (
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            color: checkedCount === 4 ? '#10B981' : 'var(--text-secondary)',
                            fontWeight: 600,
                            fontSize: '0.82rem'
                          }}>
                            {checkedCount} of 4 verified
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Date / Activity Column */}
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                      {isLive ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#10B981', fontWeight: 600 }}>
                          <Activity size={13} />
                          <span>Active real-time</span>
                        </div>
                      ) : (
                        <span>{new Date(row.completed_at).toLocaleString()}</span>
                      )}
                    </td>

                    {/* Action Column */}
                    <td style={{ textAlign: 'center' }}>
                      <button
                        onClick={() => setSelectedSubmission({ ...row, parsedMeta })}
                        className="btn btn-outline"
                        style={{
                          padding: '6px 14px',
                          fontSize: '0.82rem',
                          borderRadius: '8px',
                          borderColor: isTimedOut ? 'rgba(239, 68, 68, 0.4)' : isLive ? 'rgba(16, 185, 129, 0.4)' : 'var(--border-strong)',
                          color: isTimedOut ? '#EF4444' : isLive ? '#10B981' : 'var(--text-main)'
                        }}
                      >
                        <Eye size={13} style={{ marginRight: '5px' }} />
                        {isLive ? 'Live Monitor' : 'View Report'}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ── SUBMISSION / LIVE MONITOR REVIEW MODAL ──────────── */}
      {selectedSubmission && createPortal(
        <div 
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedSubmission(null);
          }}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'var(--bg-modal-backdrop)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 99999,
            padding: '24px 16px',
            overflowY: 'auto'
          }}
        >
          <div 
            className="glass-panel" 
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '740px',
              width: '100%',
              maxHeight: '92vh',
              display: 'flex',
              flexDirection: 'column',
              borderRadius: '24px',
              border: `1px solid ${selectedSubmission.is_time_exceeded ? 'rgba(239, 68, 68, 0.4)' : 'var(--border-strong)'}`,
              overflow: 'hidden',
              background: 'var(--bg-secondary)',
              boxShadow: 'var(--shadow-float)',
              margin: 'auto',
              position: 'relative'
            }}
          >
            {/* Modal Header */}
            <div style={{
              padding: '20px 24px',
              borderBottom: '1px solid var(--border-color)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: selectedSubmission.is_time_exceeded ? 'rgba(239, 68, 68, 0.08)' : 'var(--bg-tertiary)'
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <h3 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--text-main)', fontWeight: 800 }}>
                    Practical Assessment: {selectedSubmission.first_name} {selectedSubmission.last_name}
                  </h3>
                  {selectedSubmission.is_live && (
                    <span style={{ background: '#10B981', color: '#fff', fontSize: '0.7rem', fontWeight: 800, padding: '2px 8px', borderRadius: '6px' }} className="animate-pulse">
                      LIVE TRACKING
                    </span>
                  )}
                </div>
                <p style={{ margin: '4px 0 0 0', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  {selectedSubmission.email} • {selectedSubmission.applied_position || 'Web Developer'}
                  {selectedSubmission.completed_at ? ` • Completed on ${new Date(selectedSubmission.completed_at).toLocaleString()}` : ' • In Progress Session'}
                </p>
              </div>
              <button
                onClick={() => setSelectedSubmission(null)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <X size={22} />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
              
              {/* Overtime / Ran Out of Time Notification Callout */}
              {(selectedSubmission.is_time_exceeded || selectedSubmission.time_spent_seconds >= 2700) ? (
                <div style={{
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.4)',
                  borderRadius: '14px',
                  padding: '14px 18px',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}>
                  <AlertTriangle size={24} color="#EF4444" style={{ flexShrink: 0 }} />
                  <div>
                    <div style={{ color: '#EF4444', fontWeight: 800, fontSize: '0.94rem' }}>
                      ⚠️ CANDIDATE EXCEEDED 45-MINUTE TIME LIMIT
                    </div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginTop: '2px', lineHeight: 1.4 }}>
                      This applicant ran out of time ({formatTime(selectedSubmission.time_spent_seconds)} elapsed, exceeding the limit by {formatOvertime(selectedSubmission.time_spent_seconds)}). The submission checklist was automatically locked to prevent post-expiry verification.
                    </div>
                  </div>
                </div>
              ) : selectedSubmission.is_live ? (
                <div style={{
                  background: 'rgba(16, 185, 129, 0.1)',
                  border: '1px solid rgba(16, 185, 129, 0.35)',
                  borderRadius: '14px',
                  padding: '12px 18px',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}>
                  <Activity size={20} color="#10B981" className="animate-pulse" style={{ flexShrink: 0 }} />
                  <div>
                    <div style={{ color: '#10B981', fontWeight: 800, fontSize: '0.9rem' }}>
                      LIVE ASSESSMENT IN PROGRESS
                    </div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '2px' }}>
                      Real-time duration and checklist changes are syncing automatically with the server.
                    </div>
                  </div>
                </div>
              ) : null}

              {/* Real-Time Metrics Grid */}
              <div style={{
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-color)',
                borderRadius: '16px',
                padding: '18px 22px',
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '12px',
                marginBottom: '20px',
                textAlign: 'center'
              }}>
                <div>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', fontWeight: 600 }}>
                    Time Elapsed
                  </span>
                  <strong style={{ fontSize: '1.25rem', color: selectedSubmission.is_time_exceeded ? '#EF4444' : '#0284C7' }}>
                    {formatTime(selectedSubmission.time_spent_seconds)}
                  </strong>
                </div>
                <div>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', fontWeight: 600 }}>
                    Time Limit
                  </span>
                  <strong style={{ fontSize: '1.25rem', color: 'var(--text-main)' }}>
                    45 Mins
                  </strong>
                </div>
                <div>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', fontWeight: 600 }}>
                    Overtime
                  </span>
                  <strong style={{ fontSize: '1.25rem', color: selectedSubmission.is_time_exceeded ? '#EF4444' : '#10B981' }}>
                    {selectedSubmission.is_time_exceeded ? formatOvertime(selectedSubmission.time_spent_seconds) : 'None'}
                  </strong>
                </div>
                <div>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', fontWeight: 600 }}>
                    Checklist State
                  </span>
                  <strong style={{ fontSize: '1.25rem', color: selectedSubmission.is_time_exceeded ? '#EF4444' : '#10B981' }}>
                    {selectedSubmission.is_time_exceeded ? '🔒 Locked' : 'Verified'}
                  </strong>
                </div>
              </div>

              {/* Submission Checklist Evaluation */}
              <div style={{ marginBottom: '22px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <h4 style={{ margin: 0, fontSize: '0.98rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    Candidate Submission Checklist
                  </h4>
                  <span style={{ fontSize: '0.8rem', color: selectedSubmission.is_time_exceeded ? '#EF4444' : 'var(--text-muted)', fontWeight: 600 }}>
                    {Object.values(selectedSubmission.parsedMeta?.checklist || {}).filter(Boolean).length} of 4 items verified
                  </span>
                </div>

                <div style={{ display: 'grid', gap: '8px' }}>
                  {[
                    { key: 'check_reload', label: 'Bug #2: Form reload prevented via Fetch API.' },
                    { key: 'check_prepend', label: 'Bug #2: New leads appear at top of table dynamically.' },
                    { key: 'check_sqli', label: 'Bug #1: SQL injection refactored to PDO Prepared Statements.' },
                    { key: 'check_responsive', label: 'Bug #3: Layout made fully responsive via Tailwind CSS.' }
                  ].map(item => {
                    const isChecked = Boolean(selectedSubmission.parsedMeta?.checklist?.[item.key]);
                    return (
                      <div 
                        key={item.key} 
                        style={{
                          background: isChecked ? 'rgba(16, 185, 129, 0.08)' : 'var(--bg-subtle)',
                          border: `1px solid ${isChecked ? 'rgba(16, 185, 129, 0.35)' : 'var(--border-color)'}`,
                          borderRadius: '10px',
                          padding: '10px 14px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          fontSize: '0.88rem'
                        }}
                      >
                        <span style={{ color: isChecked ? 'var(--text-main)' : 'var(--text-secondary)', fontWeight: isChecked ? 600 : 500 }}>
                          {item.label}
                        </span>
                        {isChecked ? (
                          <span style={{ color: '#10B981', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.82rem' }}>
                            <Check size={14} strokeWidth={3} /> Verified
                          </span>
                        ) : selectedSubmission.is_time_exceeded ? (
                          <span style={{ color: '#EF4444', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.82rem' }}>
                            <Lock size={12} /> Locked (Timer Expired)
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                            Unchecked
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Candidate Remarks / Notes */}
              <div>
                <h4 style={{ margin: '0 0 8px 0', fontSize: '0.98rem', color: 'var(--text-main)' }}>
                  Candidate Notes / Remarks:
                </h4>
                <div style={{
                  background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '12px',
                  padding: '14px 16px',
                  fontSize: '0.88rem',
                  color: selectedSubmission.parsedMeta?.candidate_notes ? 'var(--text-main)' : 'var(--text-muted)',
                  fontStyle: selectedSubmission.parsedMeta?.candidate_notes ? 'normal' : 'italic',
                  whiteSpace: 'pre-wrap',
                  lineHeight: 1.6
                }}>
                  {selectedSubmission.parsedMeta?.candidate_notes || 'No candidate notes provided.'}
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div style={{ padding: '14px 24px', borderTop: '1px solid var(--border-color)', background: 'var(--bg-tertiary)', textAlign: 'right' }}>
              <button
                onClick={() => setSelectedSubmission(null)}
                className="btn btn-primary"
                style={{ padding: '8px 24px', fontSize: '0.9rem' }}
              >
                Close Report
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
