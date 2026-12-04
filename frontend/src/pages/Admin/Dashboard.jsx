import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Keyboard, Briefcase, UserCheck, Users, PhoneCall,
  ArrowUpRight, ChevronRight,
  Zap, Award, Clock, Calendar, QrCode, Code, User, Activity
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar
} from 'recharts';

/* ─────────────────────────────────────────────────────
   Animated Counter Component
───────────────────────────────────────────────────── */
function AnimatedCounter({ target, duration = 1000 }) {
  const [value, setValue] = useState(0);
  const raf = useRef(null);

  useEffect(() => {
    if (target === undefined || target === null) return;
    const start = Date.now();
    const tick = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      setValue(Math.round(eased * target));
      if (progress < 1) {
        raf.current = requestAnimationFrame(tick);
      }
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [target, duration]);

  return <span>{value}</span>;
}

/* ─────────────────────────────────────────────────────
   Mini Sparkline SVG
───────────────────────────────────────────────────── */
function Sparkline({ data = [], color = '#3B82F6', height = 36 }) {
  if (!data || data.length < 2) return null;
  const values = data.map(d => d.value ?? 0);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const w = 120;
  const h = height;
  const pad = 4;

  const points = values.map((val, idx) => {
    const x = (idx / (values.length - 1)) * (w - pad * 2) + pad;
    const y = h - ((val - min) / range) * (h - pad * 2) - pad;
    return `${x},${y}`;
  });

  const polylinePoints = points.join(' ');
  const areaPoints = `${points[0].split(',')[0]},${h} ` + points.join(' ') + ` ${points[points.length - 1].split(',')[0]},${h}`;

  const gradId = `spark-${color.replace('#', '')}`;

  return (
    <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.35} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <polygon points={areaPoints} fill={`url(#${gradId})`} />
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={polylinePoints}
      />
    </svg>
  );
}

/* ─────────────────────────────────────────────────────
   Custom Recharts Tooltip
───────────────────────────────────────────────────── */
function CustomTooltip({ active, payload, label, unit = '' }) {
  if (active && payload && payload.length) {
    const item = payload[0];
    return (
      <div style={{
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border-strong)',
        borderRadius: '12px',
        padding: '10px 14px',
        boxShadow: 'var(--shadow-float)',
        color: 'var(--text-main)'
      }}>
        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500, marginBottom: '2px' }}>
          Candidate: <span style={{ color: 'var(--text-main)', fontWeight: 700 }}>{label}</span>
        </div>
        <div style={{ fontSize: '1rem', fontWeight: 800, color: item.color || 'var(--accent-blue)' }}>
          {item.value}{unit}
        </div>
      </div>
    );
  }
  return null;
}

/* ─────────────────────────────────────────────────────
   Main Dashboard
───────────────────────────────────────────────────── */
export default function Dashboard() {
  const [typingData, setTypingData] = useState([]);
  const [bpoData, setBpoData] = useState([]);
  const [personalityData, setPersonalityData] = useState([]);
  const [mockCallData, setMockCallData] = useState([]);
  const [recentApplicants, setRecentApplicants] = useState([]);

  const [counts, setCounts] = useState({ 
    applicants: 0, 
    typing: 0, 
    bpo: 0, 
    personality: 0, 
    mock_call: 0,
    coding: 0,
    coding_live: 0
  });

  const [avgTypingWpm, setAvgTypingWpm] = useState(0);
  const [avgBpoScore, setAvgBpoScore] = useState(0);
  const [avgMockCallScore, setAvgMockCallScore] = useState(0);

  const [activeChart, setActiveChart] = useState('typing');
  const [greeting, setGreeting] = useState('');
  const [currentTime, setCurrentTime] = useState('');

  /* Greeting + live clock */
  useEffect(() => {
    const hour = new Date().getHours();
    setGreeting(hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening');
    const tick = () =>
      setCurrentTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);

  /* Data fetching */
  useEffect(() => {
    // 1. Typing
    fetch('/backend/api/admin/get_typing_results.php')
      .then(r => r.json())
      .then(d => {
        const rows = d.data || [];
        const sorted = [...rows].reverse();
        setTypingData(sorted.slice(-12).map(x => ({ 
          name: x.first_name || 'Candidate', 
          wpm: Number(x.wpm_score) || 0 
        })));
        setCounts(c => ({ ...c, typing: rows.length }));
        if (rows.length) {
          const avg = rows.reduce((acc, x) => acc + (Number(x.wpm_score) || 0), 0) / rows.length;
          setAvgTypingWpm(Math.round(avg));
        }
      }).catch(() => {});

    // 2. BPO
    fetch('/backend/api/admin/get_bpo_results.php')
      .then(r => r.json())
      .then(d => {
        const rows = d.data || [];
        const sorted = [...rows].reverse();
        setBpoData(sorted.slice(-12).map(x => ({ 
          name: x.first_name || 'Candidate', 
          score: Math.round(Number(x.score_percentage) || 0) 
        })));
        setCounts(c => ({ ...c, bpo: rows.length }));
        if (rows.length) {
          const avg = rows.reduce((acc, x) => acc + (Number(x.score_percentage) || 0), 0) / rows.length;
          setAvgBpoScore(Math.round(avg));
        }
      }).catch(() => {});

    // 3. Personality
    fetch('/backend/api/admin/get_personality_results.php')
      .then(r => r.json())
      .then(d => {
        const rows = d.data || [];
        const sorted = [...rows].reverse();
        setPersonalityData(sorted.slice(-12).map(x => ({ 
          name: x.first_name || 'Candidate', 
          match: Number(x.overall_score) || 0 
        })));
        setCounts(c => ({ ...c, personality: rows.length }));
      }).catch(() => {});

    // 4. Mock Call Evaluations
    fetch('/backend/api/admin/get_mock_call_evaluations.php')
      .then(r => r.json())
      .then(d => {
        const all = d.data || [];
        const evaluated = all.filter(x => x.evaluation_id);
        const sorted = [...evaluated].reverse();
        setMockCallData(sorted.slice(-12).map(x => ({ 
          name: x.first_name || 'Candidate', 
          score: Number(x.total_score) || 0 
        })));
        setCounts(c => ({ ...c, mock_call: evaluated.length }));
        if (evaluated.length) {
          const avg = evaluated.reduce((acc, x) => acc + (Number(x.total_score) || 0), 0) / evaluated.length;
          setAvgMockCallScore(Math.round(avg));
        }
      }).catch(() => {});

    // 5. Practical Dev Assessments
    fetch('/backend/api/admin/get_coding_results.php')
      .then(r => r.json())
      .then(d => {
        const rows = d.data || [];
        const liveCount = d.summary?.live_in_progress || 0;
        setCounts(c => ({ ...c, coding: rows.length, coding_live: liveCount }));
      }).catch(() => {});

    // 6. Total Applicants & Recent Roster
    fetch('/backend/api/admin/get_applicants.php')
      .then(r => r.json())
      .then(d => {
        const rows = d.data || [];
        setCounts(c => ({ ...c, applicants: rows.length }));
        setRecentApplicants(rows.slice(0, 5));
      })
      .catch(() => {});
  }, []);

  /* Sparkline data structures */
  const typingSparkline      = typingData.map(x => ({ value: x.wpm }));
  const bpoSparkline         = bpoData.map(x => ({ value: x.score }));
  const personalitySparkline = personalityData.map(x => ({ value: x.match }));
  const mockCallSparkline    = mockCallData.map(x => ({ value: x.score }));

  /* Stat Cards Configuration (6 columns responsive) */
  const statCards = [
    {
      label: 'Total Applicants',
      count: counts.applicants,
      sub: 'Registered candidates',
      icon: Users,
      color: '#6366F1',
      gradient: 'linear-gradient(135deg, rgba(99, 102, 241, 0.16), rgba(99, 102, 241, 0.04))',
      border: 'rgba(99, 102, 241, 0.28)',
      to: '/admin/applicants',
      sparkline: null,
    },
    {
      label: 'Mock Call Eval',
      count: counts.mock_call,
      sub: `Avg ${avgMockCallScore}/30 pts`,
      icon: PhoneCall,
      color: '#10B981',
      gradient: 'linear-gradient(135deg, rgba(16, 185, 129, 0.16), rgba(16, 185, 129, 0.04))',
      border: 'rgba(16, 185, 129, 0.28)',
      to: '/admin/mock-call',
      sparkline: mockCallSparkline,
    },
    {
      label: 'Typing Speed',
      count: counts.typing,
      sub: `Avg ${avgTypingWpm} WPM`,
      icon: Keyboard,
      color: '#F43F5E',
      gradient: 'linear-gradient(135deg, rgba(244, 63, 94, 0.16), rgba(244, 63, 94, 0.04))',
      border: 'rgba(244, 63, 94, 0.28)',
      to: '/admin/typing',
      sparkline: typingSparkline,
    },
    {
      label: 'BPO Knowledge',
      count: counts.bpo,
      sub: `Avg ${avgBpoScore}% score`,
      icon: Briefcase,
      color: '#0EA5E9',
      gradient: 'linear-gradient(135deg, rgba(14, 165, 233, 0.16), rgba(14, 165, 233, 0.04))',
      border: 'rgba(14, 165, 233, 0.28)',
      to: '/admin/bpo',
      sparkline: bpoSparkline,
    },
    {
      label: 'Personality Tests',
      count: counts.personality,
      sub: 'Behavioral profiles',
      icon: UserCheck,
      color: '#F59E0B',
      gradient: 'linear-gradient(135deg, rgba(245, 158, 11, 0.16), rgba(245, 158, 11, 0.04))',
      border: 'rgba(245, 158, 11, 0.28)',
      to: '/admin/personality',
      sparkline: personalitySparkline,
    },
    {
      label: 'Practical Dev Test',
      count: counts.coding,
      sub: counts.coding_live > 0 ? `${counts.coding_live} live session(s)` : '45m bug-fix track',
      icon: Code,
      color: '#0284C7',
      gradient: 'linear-gradient(135deg, rgba(2, 132, 199, 0.16), rgba(2, 132, 199, 0.04))',
      border: 'rgba(2, 132, 199, 0.28)',
      to: '/admin/coding',
      sparkline: null,
    }
  ];

  /* Chart Tabs */
  const chartTabs = [
    { key: 'typing',      label: 'Typing Speed', color: '#F43F5E', icon: Keyboard  },
    { key: 'mock_call',   label: 'Mock Call',    color: '#10B981', icon: PhoneCall },
    { key: 'bpo',         label: 'BPO Scores',   color: '#0EA5E9', icon: Briefcase },
    { key: 'personality', label: 'Personality',  color: '#F59E0B', icon: UserCheck },
  ];

  const chartInfo = {
    typing:      { data: typingData,      dataKey: 'wpm',   unit: ' WPM', color: '#F43F5E', type: 'area' },
    mock_call:   { data: mockCallData,    dataKey: 'score', unit: ' pts', color: '#10B981', type: 'area' },
    bpo:         { data: bpoData,         dataKey: 'score', unit: '%',    color: '#0EA5E9', type: 'bar'  },
    personality: { data: personalityData, dataKey: 'match', unit: '%',    color: '#F59E0B', type: 'bar'  },
  };

  const active = chartInfo[activeChart];

  /* Quick Access Links */
  const quickLinks = [
    { label: 'All Applicants',      to: '/admin/applicants',  icon: Users,     color: '#6366F1', sub: `${counts.applicants} candidates` },
    { label: 'Mock Call Hub',       to: '/admin/mock-call',   icon: PhoneCall, color: '#10B981', sub: `${counts.mock_call} evaluated` },
    { label: 'Practical Dev Test',  to: '/admin/coding',      icon: Code,      color: '#0284C7', sub: `${counts.coding} tracked` },
    { label: 'Typing Results',      to: '/admin/typing',      icon: Keyboard,  color: '#F43F5E', sub: `${counts.typing} submitted` },
    { label: 'BPO Knowledge',       to: '/admin/bpo',         icon: Briefcase, color: '#0EA5E9', sub: `${counts.bpo} completed` },
    { label: 'Personality Profile', to: '/admin/personality', icon: UserCheck, color: '#F59E0B', sub: `${counts.personality} tests` },
    { label: 'System QR Code',      to: '/admin/qr-code',     icon: QrCode,    color: '#3B82F6', sub: 'Generate & print posters' },
  ];

  return (
    <div className="animate-reveal" style={{ paddingBottom: '32px' }}>
      {/* ────── Top Welcome Bar ────── */}
      <div className="admin-welcome-bar" style={{
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        marginBottom: '26px', 
        flexWrap: 'wrap', 
        gap: '16px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 10px',
              borderRadius: '20px',
              background: 'rgba(16, 185, 129, 0.12)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              fontSize: '0.75rem',
              color: '#10B981',
              fontWeight: 700
            }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10B981', boxShadow: '0 0 6px #10B981' }} />
              Live Recruitment System
            </span>
            <span style={{ color: 'var(--text-subtle)', fontSize: '0.8rem' }}>•</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
              <Calendar size={13} />
              {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
              {currentTime && <span>· <Clock size={12} style={{ display: 'inline', verticalAlign: '-1px' }} /> {currentTime}</span>}
            </div>
          </div>

          <h2 className="admin-page-title text-gradient" style={{
            fontSize: '2.1rem', 
            fontWeight: 800, 
            lineHeight: 1.15, 
            letterSpacing: '-0.5px',
            margin: '2px 0 6px 0'
          }}>
            {greeting}, Admin 👋
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: 0 }}>
            Here is your live applicant evaluation summary and assessment pipeline today.
          </p>
        </div>

        {/* Quick Top Actions */}
        <div className="admin-welcome-actions" style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <Link
            to="/admin/qr-code"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 18px',
              borderRadius: '12px',
              background: 'rgba(59, 130, 246, 0.12)',
              border: '1px solid rgba(59, 130, 246, 0.28)',
              color: 'var(--accent-blue)',
              fontWeight: 600,
              fontSize: '0.85rem',
              textDecoration: 'none',
              transition: 'all 0.25s ease'
            }}
          >
            <QrCode size={15} /> System QR Code
          </Link>

          <Link
            to="/admin/mock-call"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 18px',
              borderRadius: '12px',
              background: 'rgba(16, 185, 129, 0.12)',
              border: '1px solid rgba(16, 185, 129, 0.28)',
              color: '#10B981',
              fontWeight: 600,
              fontSize: '0.85rem',
              textDecoration: 'none',
              transition: 'all 0.25s ease'
            }}
          >
            <PhoneCall size={15} /> Mock Call Hub
          </Link>

          <Link
            to="/admin/applicants"
            className="btn btn-primary"
            style={{
              padding: '10px 20px',
              borderRadius: '12px',
              fontSize: '0.85rem',
              textDecoration: 'none'
            }}
          >
            <Users size={15} /> View Applicants <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>

      {/* ────── Top 6 Stat Cards Grid ────── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))',
        gap: '14px',
        marginBottom: '24px'
      }}>
        {statCards.map(card => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              style={{
                textDecoration: 'none',
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
                overflow: 'hidden',
                padding: '20px',
                borderRadius: '18px',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                backdropFilter: 'blur(18px)',
                transition: 'all 0.25s ease',
                boxShadow: 'var(--shadow-card)'
              }}
              onMouseOver={e => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.borderColor = card.color + '60';
              }}
              onMouseOut={e => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.borderColor = 'var(--border-color)';
              }}
            >
              {/* Subtle top light bar */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: '20%',
                right: '20%',
                height: '2px',
                background: `linear-gradient(90deg, transparent, ${card.color}, transparent)`,
                opacity: 0.7
              }} />

              {/* Card Header: Icon & Live tag */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                <div style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  background: card.gradient,
                  border: `1px solid ${card.border}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: card.color
                }}>
                  <Icon size={19} />
                </div>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '16px',
                  padding: '3px 8px'
                }}>
                  <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: card.color }} />
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem', fontWeight: 600 }}>Live</span>
                </div>
              </div>

              {/* Counter */}
              <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--text-main)', lineHeight: 1, marginBottom: '4px' }}>
                <AnimatedCounter target={card.count} />
              </div>

              {/* Label & Subtitle */}
              <div style={{ color: 'var(--text-secondary)', fontWeight: 700, fontSize: '0.88rem', marginBottom: '2px' }}>
                {card.label}
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.74rem' }}>
                {card.sub}
              </div>

              {/* Sparkline */}
              {card.sparkline && card.sparkline.length > 1 && (
                <div style={{ marginTop: '12px', opacity: 0.8 }}>
                  <Sparkline data={card.sparkline} color={card.color} height={32} />
                </div>
              )}
            </Link>
          );
        })}
      </div>

      {/* ────── Main Section: Charts + Quick Access ────── */}
      <div className="admin-charts-grid" style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) 340px',
        gap: '20px',
        alignItems: 'stretch',
        marginBottom: '24px'
      }}>
        {/* Left: Performance Trends Chart Panel */}
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderRadius: '22px',
          padding: '24px',
          backdropFilter: 'blur(20px)',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: 'var(--shadow-card)'
        }}>
          {/* Header & Category Segments */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '20px',
            flexWrap: 'wrap',
            gap: '12px'
          }}>
            <div>
              <h3 style={{ color: 'var(--text-main)', fontSize: '1.15rem', fontWeight: 700, margin: 0 }}>
                Performance Analytics
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', margin: '2px 0 0' }}>
                Candidate test trends across recent submissions
              </p>
            </div>

            {/* Segmented Tab Controller */}
            <div className="admin-chart-tabs" style={{
              display: 'flex',
              gap: '4px',
              background: 'var(--bg-tertiary)',
              padding: '4px',
              borderRadius: '12px',
              border: '1px solid var(--border-color)'
            }}>
              {chartTabs.map(tab => {
                const TabIcon = tab.icon;
                const isActive = activeChart === tab.key;

                return (
                  <button
                    key={tab.key}
                    onClick={() => setActiveChart(tab.key)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '7px 12px',
                      borderRadius: '8px',
                      border: 'none',
                      cursor: 'pointer',
                      fontFamily: 'var(--font-family)',
                      fontWeight: 600,
                      fontSize: '0.78rem',
                      transition: 'all 0.2s ease',
                      background: isActive ? tab.color : 'transparent',
                      color: isActive ? '#ffffff' : 'var(--text-muted)',
                      boxShadow: isActive ? `0 2px 10px ${tab.color}40` : 'none'
                    }}
                  >
                    <TabIcon size={13} /> {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chart Rendering */}
          <div style={{ width: '100%', height: 360, flex: 1, minHeight: '320px' }}>
            <ResponsiveContainer width="100%" height="100%">
              {active.type === 'area' ? (
                <AreaChart data={active.data} margin={{ top: 10, right: 15, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="mainGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={active.color} stopOpacity={0.45} />
                      <stop offset="95%" stopColor={active.color} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                  <XAxis 
                    dataKey="name" 
                    stroke="var(--chart-axis)" 
                    fontSize={11} 
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <YAxis 
                    stroke="var(--chart-axis)" 
                    fontSize={11} 
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <RechartsTooltip 
                    content={<CustomTooltip unit={active.unit} />} 
                    cursor={{ stroke: 'var(--border-strong)', strokeWidth: 1.5 }} 
                  />
                  <Area
                    type="monotone" 
                    dataKey={active.dataKey}
                    stroke={active.color} 
                    strokeWidth={2.8}
                    fillOpacity={1} 
                    fill="url(#mainGrad)"
                    dot={{ fill: active.color, strokeWidth: 0, r: 3.5 }}
                    activeDot={{ r: 6, fill: active.color, stroke: '#fff', strokeWidth: 2 }}
                  />
                </AreaChart>
              ) : (
                <BarChart data={active.data} margin={{ top: 10, right: 15, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="mainBarGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={active.color} stopOpacity={0.9} />
                      <stop offset="100%" stopColor={active.color} stopOpacity={0.35} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                  <XAxis 
                    dataKey="name" 
                    stroke="var(--chart-axis)" 
                    fontSize={11} 
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <YAxis 
                    stroke="var(--chart-axis)" 
                    fontSize={11} 
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <RechartsTooltip 
                    content={<CustomTooltip unit={active.unit} />} 
                    cursor={{ fill: 'var(--bg-subtle)' }} 
                  />
                  <Bar 
                    dataKey={active.dataKey} 
                    fill="url(#mainBarGrad)" 
                    radius={[6, 6, 0, 0]} 
                  />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Quick Access & Key Metrics */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Quick Access Card */}
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: '22px',
            padding: '20px',
            backdropFilter: 'blur(20px)',
            boxShadow: 'var(--shadow-card)'
          }}>
            <h3 style={{ 
              color: 'var(--text-main)', 
              fontSize: '0.95rem', 
              fontWeight: 700, 
              marginBottom: '14px', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px' 
            }}>
              <Zap size={15} style={{ color: '#F59E0B' }} /> Quick Navigation
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
              {quickLinks.map(item => {
                const ItemIcon = item.icon;
                return (
                  <Link
                    key={item.to} 
                    to={item.to}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '9px 12px',
                      borderRadius: '12px',
                      background: 'var(--bg-subtle)',
                      border: '1px solid var(--border-color)',
                      textDecoration: 'none',
                      transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                    }}
                    onMouseOver={e => {
                      e.currentTarget.style.background = 'var(--bg-subtle-hover)';
                      e.currentTarget.style.borderColor = item.color + '50';
                      e.currentTarget.style.transform = 'translateX(4px)';
                    }}
                    onMouseOut={e => {
                      e.currentTarget.style.background = 'var(--bg-subtle)';
                      e.currentTarget.style.borderColor = 'var(--border-color)';
                      e.currentTarget.style.transform = 'translateX(0)';
                    }}
                  >
                    <div style={{
                      background: item.color + '18',
                      borderRadius: '9px',
                      padding: '7px',
                      flexShrink: 0,
                      color: item.color
                    }}>
                      <ItemIcon size={15} />
                    </div>

                    <div style={{ flex: 1 }}>
                      <div style={{ color: 'var(--text-main)', fontWeight: 600, fontSize: '0.82rem' }}>
                        {item.label}
                      </div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>
                        {item.sub}
                      </div>
                    </div>

                    <ChevronRight size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Key Pipeline Metrics */}
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: '22px',
            padding: '18px 20px',
            backdropFilter: 'blur(20px)',
            boxShadow: 'var(--shadow-card)'
          }}>
            <h3 style={{ 
              color: 'var(--text-main)', 
              fontSize: '0.92rem', 
              fontWeight: 700, 
              marginBottom: '12px', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px' 
            }}>
              <Award size={15} style={{ color: 'var(--accent-blue)' }} /> Performance Summary
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div style={{
                background: 'rgba(244, 63, 94, 0.08)',
                border: '1px solid rgba(244, 63, 94, 0.22)',
                borderRadius: '12px',
                padding: '12px 10px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '2px', fontWeight: 600 }}>Avg WPM</div>
                <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#F43F5E' }}>
                  <AnimatedCounter target={avgTypingWpm} />
                </div>
              </div>

              <div style={{
                background: 'rgba(14, 165, 233, 0.08)',
                border: '1px solid rgba(14, 165, 233, 0.22)',
                borderRadius: '12px',
                padding: '12px 10px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '2px', fontWeight: 600 }}>Avg BPO</div>
                <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#0EA5E9' }}>
                  <AnimatedCounter target={avgBpoScore} />%
                </div>
              </div>

              <div style={{
                background: 'rgba(16, 185, 129, 0.08)',
                border: '1px solid rgba(16, 185, 129, 0.22)',
                borderRadius: '12px',
                padding: '12px 10px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '2px', fontWeight: 600 }}>Avg Mock Call</div>
                <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#10B981' }}>
                  <AnimatedCounter target={avgMockCallScore} /><span style={{ fontSize: '0.85rem' }}>/30</span>
                </div>
              </div>

              <div style={{
                background: 'rgba(99, 102, 241, 0.08)',
                border: '1px solid rgba(99, 102, 241, 0.22)',
                borderRadius: '12px',
                padding: '12px 10px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '2px', fontWeight: 600 }}>Total Tests</div>
                <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#6366F1' }}>
                  <AnimatedCounter target={counts.typing + counts.bpo + counts.personality + counts.mock_call + counts.coding} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ────── Recent Registered Candidates Table ────── */}
      <div className="glass-panel" style={{ borderRadius: '22px', overflow: 'hidden' }}>
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'rgba(99, 102, 241, 0.12)',
              border: '1px solid rgba(99, 102, 241, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#6366F1'
            }}>
              <Activity size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)' }}>
                Recent Candidate Registrations
              </h3>
              <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Latest applicants entering the assessment pipeline
              </p>
            </div>
          </div>
          <Link to="/admin/applicants" className="btn btn-outline" style={{ padding: '7px 14px', fontSize: '0.82rem', borderRadius: '10px' }}>
            View Full Roster <ChevronRight size={14} />
          </Link>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="enterprise-table">
            <thead>
              <tr>
                <th>Candidate</th>
                <th>Applied Track</th>
                <th>Email &amp; Phone</th>
                <th>Registered Date</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {recentApplicants.map(app => {
                const isWeb = (app.applied_position || '').toLowerCase().includes('web');
                return (
                  <tr key={app.id}>
                    <td>
                      <div className="flex items-center gap-sm">
                        <div style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '50%',
                          background: 'rgba(59, 130, 246, 0.12)',
                          border: '1px solid rgba(59, 130, 246, 0.25)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'var(--accent-blue)'
                        }}>
                          <User size={16} />
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '0.92rem' }}>
                            {app.first_name} {app.last_name}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID: #{app.id}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="pill" style={{
                        background: isWeb ? 'rgba(2, 132, 199, 0.12)' : 'rgba(59, 130, 246, 0.12)',
                        color: isWeb ? '#0284C7' : 'var(--accent-blue)',
                        border: `1px solid ${isWeb ? 'rgba(2, 132, 199, 0.28)' : 'rgba(59, 130, 246, 0.28)'}`,
                        fontSize: '0.76rem',
                        fontWeight: 700
                      }}>
                        {app.applied_position || 'Agent'}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.88rem', fontWeight: 500, color: 'var(--text-main)' }}>{app.email}</div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{app.phone_number || 'No phone'}</div>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      {new Date(app.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <Link
                        to="/admin/applicants"
                        className="btn btn-outline"
                        style={{ padding: '6px 12px', fontSize: '0.78rem', borderRadius: '8px' }}
                      >
                        Inspect <ArrowUpRight size={13} />
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {recentApplicants.length === 0 && (
                <tr>
                  <td colSpan="5" style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No recent applicants found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
