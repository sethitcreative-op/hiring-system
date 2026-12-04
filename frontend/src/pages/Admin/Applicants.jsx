import React, { useState, useEffect } from 'react';
import { Briefcase, User, Users, Mail, Phone, MapPin, Calendar, BadgeCheck, Eye, EyeOff, Trash2, Download, ClipboardList, Search, Keyboard, Activity, UserCheck, PhoneCall, Code, CheckCircle2, Clock } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/* ── Status helpers ─────────────────────────────────── */
const TEST_STEPS = [
  { key: 'typing',      label: 'Typing Test',      icon: Keyboard,     color: '#F43F5E' },
  { key: 'bpo',         label: 'BPO Test',         icon: Briefcase,    color: '#0EA5E9' },
  { key: 'personality', label: 'Personality Test', icon: UserCheck,    color: '#F59E0B' },
  { key: 'mock_call',   label: 'Mock Call Eval',   icon: PhoneCall,    color: '#10B981' },
];

function statusScore(st) {
  if (!st) return 0;
  if (st.is_web_developer) {
    return [st.coding].filter(Boolean).length;
  }
  return [st.typing, st.bpo, st.personality, st.mock_call].filter(Boolean).length;
}

function StatusBadge({ status }) {
  const isWeb = Boolean(status?.is_web_developer);
  const score = statusScore(status);
  const total = isWeb ? 1 : 4;
  const pct   = score / total;
  const color = pct === 1 ? '#10B981' : pct >= 0.5 ? '#F59E0B' : pct > 0 ? '#0EA5E9' : '#64748B';
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '6px',
      padding: '4px 10px', borderRadius: '20px', fontSize: '0.78rem', fontWeight: 700,
      background: color + '1A', border: `1px solid ${color}55`, color
    }}>
      <Activity size={12} />
      {score}/{total} {isWeb ? '(Dev)' : ''}
    </span>
  );
}

export default function Applicants() {
  const [data, setData] = useState([]);
  const [testStatuses, setTestStatuses] = useState({});
  const [expandedId, setExpandedId] = useState(null);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  useEffect(() => {
    fetch('/backend/api/admin/get_applicants.php')
      .then(res => res.json())
      .then(d => {
        // Parse JSON strings back into arrays/objects for rendering
        const parsedData = (d.data || []).map(applicant => {
          const safeParse = (str) => {
            try { return str ? JSON.parse(str) : []; } catch(e) { return []; }
          };
          return {
            ...applicant,
            education: safeParse(applicant.education),
            work_experience: safeParse(applicant.work_experience),
            skills: safeParse(applicant.skills),
            certifications: safeParse(applicant.certifications),
            references_data: safeParse(applicant.references_data),
            attachments: safeParse(applicant.attachments)
          };
        });
        setData(parsedData);
      })
      .catch(e => console.error(e));

    // Fetch test statuses for all applicants
    fetch('/backend/api/admin/get_all_applicant_statuses.php')
      .then(res => res.json())
      .then(d => setTestStatuses(d.data || {}))
      .catch(e => console.error(e));
  }, []);

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const handleDelete = async (e, id, name) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete applicant ${name}? This action cannot be undone.`)) {
      try {
        const res = await fetch('/backend/api/admin/delete_applicant.php', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id })
        });
        if (res.ok) {
          setData(data.filter(a => a.id !== id));
        } else {
          alert('Failed to delete applicant.');
        }
      } catch (err) {
        console.error(err);
        alert('Error connecting to backend.');
      }
    }
  };

  const handleDownload = async (e, applicant) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/backend/api/admin/get_applicant_tests.php?applicant_id=${applicant.id}`);
      const d = await res.json();
      const tests = d.data;

      const doc = new jsPDF({ unit: 'mm', format: 'a4' });
      const pageW = doc.internal.pageSize.getWidth();
      const fullName = `${applicant.first_name} ${applicant.last_name}`;
      const generatedOn = new Date().toLocaleString('en-PH', { dateStyle: 'long', timeStyle: 'short' });

      // ── Header Banner ──────────────────────────────────────
      doc.setFillColor(15, 23, 42);          // deep navy
      doc.rect(0, 0, pageW, 38, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text('HireImpact Assessment Report', 14, 15);

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(`Applicant: ${fullName}   |   ID: #${applicant.id}   |   Email: ${applicant.email || '—'}`, 14, 24);
      doc.text(`Generated: ${generatedOn}`, 14, 31);

      // ── Reset text colour for body ─────────────────────────
      doc.setTextColor(30, 30, 30);
      let yPos = 48;

      const sectionHeader = (title, color) => {
        doc.setFillColor(...color);
        doc.rect(14, yPos - 5, pageW - 28, 9, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text(title, 17, yPos + 1);
        doc.setTextColor(30, 30, 30);
        yPos += 9;
      };

      const tableStyle = {
        styles: { fontSize: 10, cellPadding: 4, lineColor: [220, 220, 230], lineWidth: 0.3, fontStyle: 'bold' },
        headStyles: { fillColor: [245, 247, 250], textColor: [60, 60, 80], fontStyle: 'bold' },
        alternateRowStyles: { fillColor: [252, 252, 255] },
        margin: { left: 14, right: 14 }
      };

      if (!tests.bpo && !tests.personality && !tests.typing && !tests.mock_call && !tests.coding) {
        doc.setFontSize(12);
        doc.setFont('helvetica', 'italic');
        doc.text('No test results found for this applicant.', 14, yPos);
        doc.save(`${applicant.first_name}_${applicant.last_name}_results.pdf`);
        return;
      }

      // ── 1. BPO Knowledge Test ──────────────────────────────
      if (tests.bpo) {
        sectionHeader('BPO KNOWLEDGE TEST', [37, 99, 235]);
        yPos += 3;
        const bpo = tests.bpo;
        const pct = parseFloat(bpo.score_percentage || 0).toFixed(2);
        const passed = parseFloat(pct) >= 70;

        autoTable(doc, {
          startY: yPos,
          head: [['Field', 'Result']],
          body: [
            ['Score',           `${bpo.correct_answers} / ${bpo.total_questions} correct`],
            ['Score Percentage',`${pct}%  ${passed ? '✓ PASSED' : '✗ FAILED'}`],
            ['Date Completed',  new Date(bpo.completed_at).toLocaleString('en-PH', { dateStyle: 'long', timeStyle: 'short' })]
          ],
          ...tableStyle
        });
        yPos = doc.lastAutoTable.finalY + 12;
      }

      // ── 2. Typing Speed Test ───────────────────────────────
      if (tests.typing) {
        sectionHeader('TYPING SPEED TEST', [5, 150, 105]);
        yPos += 3;
        const t = tests.typing;
        const wpm   = t.wpm_score || '—';
        const acc   = t.accuracy  ? `${parseFloat(t.accuracy).toFixed(2)}%` : '—';
        const errs  = t.errors    !== null && t.errors !== '' ? t.errors : '—';

        autoTable(doc, {
          startY: yPos,
          head: [['Field', 'Result']],
          body: [
            ['Words Per Minute (WPM)', wpm],
            ['Accuracy',               acc],
            ['Errors',                 errs],
            ['Date Completed',         new Date(t.completed_at).toLocaleString('en-PH', { dateStyle: 'long', timeStyle: 'short' })]
          ],
          ...tableStyle
        });
        yPos = doc.lastAutoTable.finalY + 12;
      }

      // ── 3. Personality Assessment ──────────────────────────
      if (tests.personality) {
        sectionHeader('PERSONALITY ASSESSMENT', [124, 58, 237]);
        yPos += 3;
        const p = tests.personality;

        autoTable(doc, {
          startY: yPos,
          head: [['Trait / Category', 'Score']],
          body: [
            ['Overall Score',         `${p.overall_score ?? '—'} / 100`],
            ['Stress Tolerance',       `${p.stress_tolerance_score ?? '—'} / 100`],
            ['Teamwork',               `${p.teamwork_score ?? '—'} / 100`],
            ['Detail-Oriented',        `${p.detail_oriented_score ?? '—'} / 100`],
            ['Date Completed',         new Date(p.completed_at).toLocaleString('en-PH', { dateStyle: 'long', timeStyle: 'short' })]
          ],
          ...tableStyle
        });
        yPos = doc.lastAutoTable.finalY + 12;
      }

      // ── 4. Mock Call Evaluation ────────────────────────────
      if (tests.mock_call) {
        if (yPos > 190) {
          doc.addPage();
          yPos = 20;
        }
        sectionHeader('MOCK CALL EVALUATION', [16, 185, 129]);
        yPos += 3;
        const m = tests.mock_call;
        const evalDate = m.created_at 
          ? new Date(m.created_at).toLocaleString('en-PH', { dateStyle: 'long', timeStyle: 'short' }) 
          : '—';

        const mockCallBody = [
          ['Evaluator',                  m.evaluator_name || '—'],
          ['Total Score',                `${m.total_score} / 30 points`],
          ['Interpretation',             m.interpretation || '—'],
          ['Clarity of English',         `${m.clarity_of_english} / 5`],
          ['Pronunciation & Enunciation', `${m.pronunciation_enunciation} / 5`],
          ['Consistency',                `${m.consistency} / 5`],
          ['Confidence',                 `${m.confidence} / 5`],
          ['Communication Skills',       `${m.communication_skills} / 5`],
          ['Call Guidance / Flow',       `${m.call_guidance_flow} / 5`],
          ['Date Evaluated',             evalDate]
        ];

        // Add evaluator notes if present
        if (m.notes && m.notes.trim()) {
          mockCallBody.push(['Evaluator Notes', m.notes.trim()]);
        }

        autoTable(doc, {
          startY: yPos,
          head: [['Evaluation Metric', 'Score / Details']],
          body: mockCallBody,
          ...tableStyle,
          columnStyles: {
            1: { cellWidth: 'auto' }
          }
        });
        yPos = doc.lastAutoTable.finalY + 12;
      }

      // ── 5. Web Developer Practical Assessment ─────────────
      if (tests.coding) {
        if (yPos > 190) {
          doc.addPage();
          yPos = 20;
        }
        sectionHeader('WEB DEVELOPER PRACTICAL ASSESSMENT', [14, 165, 233]);
        yPos += 3;
        const c = tests.coding;
        const evalDate = new Date(c.completed_at).toLocaleString('en-PH', { dateStyle: 'long', timeStyle: 'short' });
        const isExceeded = Boolean(c.is_time_exceeded || (c.time_spent_seconds >= 2700));

        autoTable(doc, {
          startY: yPos,
          head: [['Metric / Module', 'Score / Status']],
          body: [
            ['Assessment Title', 'Web Developer Practical Assessment (Bug-Fix & Refactoring)'],
            ['Time Limit', '45 Minutes'],
            ['Time Elapsed', `${Math.floor((c.time_spent_seconds || 0) / 60)}m ${(c.time_spent_seconds || 0) % 60}s${isExceeded ? ' (EXCEEDED 45m LIMIT)' : ''}`],
            ['Bug #1 (api.php)', 'Security Vulnerability (SQL Injection to PDO Prepared Statements)'],
            ['Bug #2 (index.html)', 'Form Behavior & Submission (Prevent Default & Fetch API)'],
            ['Bug #3 (index.html)', 'Responsive Layout Defect (Tailwind CSS Responsive Utilities)'],
            ['Assessment Status', isExceeded ? '⚠️ COMPLETED (EXCEEDED TIME LIMIT)' : '✓ COMPLETED ON TIME'],
            ['Date Completed', evalDate]
          ],
          ...tableStyle
        });
        yPos = doc.lastAutoTable.finalY + 12;
      } else if (tests.coding_live) {
        if (yPos > 190) {
          doc.addPage();
          yPos = 20;
        }
        sectionHeader('WEB DEVELOPER PRACTICAL ASSESSMENT (IN PROGRESS)', [14, 165, 233]);
        yPos += 3;
        const cl = tests.coding_live;
        autoTable(doc, {
          startY: yPos,
          head: [['Metric / Module', 'Score / Status']],
          body: [
            ['Assessment Title', 'Web Developer Practical Assessment (Bug-Fix & Refactoring)'],
            ['Time Limit', '45 Minutes'],
            ['Real-Time Elapsed', `${Math.floor((cl.time_spent_seconds || 0) / 60)}m ${(cl.time_spent_seconds || 0) % 60}s`],
            ['Real-Time Status', cl.is_time_exceeded ? '⚠️ RAN OUT OF TIME (CHECKLIST LOCKED)' : '● IN PROGRESS (ACTIVE NOW)'],
            ['Started At', new Date(cl.started_at).toLocaleString('en-PH')]
          ],
          ...tableStyle
        });
        yPos = doc.lastAutoTable.finalY + 12;
      }

      // ── Footer ─────────────────────────────────────────────
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 160);
        doc.text(`HireImpact Applicant Report  |  Confidential  |  Page ${i} of ${pageCount}`, pageW / 2, 290, { align: 'center' });
      }

      doc.save(`${applicant.first_name}_${applicant.last_name}_TestResults.pdf`);
    } catch (err) {
      console.error(err);
      alert('Error generating PDF: ' + err.message);
    }
  };

  const handleEvalForm = (e, applicant) => {
    e.stopPropagation();
    const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const fullName = `${applicant.first_name} ${applicant.last_name}`;

    // ── White background ────────────────────────────────────
    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, pageW, pageH, 'F');

    // ── Helper colours ───────────────────────────────────────
    const GREEN  = [0, 128, 0];
    const BLACK  = [0, 0, 0];
    const LGRAY  = [200, 200, 200];
    const DKGRAY = [60, 60, 60];

    // ── Thin border around page ──────────────────────────────
    doc.setDrawColor(...LGRAY);
    doc.setLineWidth(0.4);
    doc.rect(8, 8, pageW - 16, pageH - 16);

    let y = 16;

    // ── Top Fields: Applicant Name, Total Score, Evaluator ───
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(...BLACK);

    doc.text("Applicant's Name:", 12, y);
    doc.setDrawColor(...BLACK);
    doc.setLineWidth(0.3);
    doc.line(45, y, 120, y);
    doc.text(fullName, 46, y - 1);

    doc.text('Total Score', 140, y);
    doc.line(158, y, 198, y);

    y += 7;
    doc.text('Evaluator:', 12, y);
    doc.line(30, y, 120, y);

    y += 12;

    // ── Section layout helpers ────────────────────────────────
    const colL = 12;
    const colR = 108;
    const colW = 90;

    const sectionTitle = (title, x, curY) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(...GREEN);
      doc.text(title, x, curY);
      doc.setTextColor(...BLACK);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
    };

    const scoreRow = (score, desc, x, curY) => {
      doc.setDrawColor(...GREEN);
      doc.setLineWidth(0.4);
      doc.rect(x, curY - 3.5, 4, 4);
      doc.setTextColor(...DKGRAY);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text(String(score), x + 5.5, curY);
      doc.setFont('helvetica', 'normal');
      const lines = doc.splitTextToSize(desc, colW - 14);
      doc.text(lines, x + 10, curY);
      return curY + (lines.length * 4.5);
    };

    const criteria = [
      {
        title: 'Clarity of English',
        col: 0,
        rows: [
          [5, 'Speaks fluently with clear pronunciation; no noticeable grammar or vocabulary issues.'],
          [4, 'Mostly clear; minor errors that don\u2019t affect understanding.'],
          [3, 'Understandable but with frequent grammar or pronunciation mistakes.'],
          [2, 'Hard to follow; frequent errors that affect comprehension.'],
          [1, 'Communication is unclear and difficult to understand'],
        ]
      },
      {
        title: 'Pronunciation & Enunciation',
        col: 1,
        rows: [
          [5, 'Pronounces words correctly; enunciates sounds of letters clearly.'],
          [4, 'Minor mispronunciations but overall understandable.'],
          [3, 'Frequent mispronunciations; sometimes unclear.'],
          [2, 'Many words mispronounced; difficult to follow.'],
          [1, 'Pronunciation consistently hinders understanding.'],
        ]
      },
      {
        title: 'Consistency',
        col: 0,
        rows: [
          [5, 'Maintains steady tone, pace, and professionalism throughout the call.'],
          [4, 'Minor lapses in tone or pace but overall consistent.'],
          [3, 'Noticeable inconsistencies in delivery or professionalism.'],
          [2, 'Frequently inconsistent; tone or pace distracts from the call.'],
          [1, 'Highly inconsistent; call feels disorganized'],
        ]
      },
      {
        title: 'Confidence',
        col: 1,
        rows: [
          [5, 'Speaks with assurance, calmness, and authority; no hesitation.'],
          [4, 'Generally confident with minor hesitation.'],
          [3, 'Some nervousness noticeable but manages through.'],
          [2, 'Lacks confidence; frequent hesitation or uncertainty.'],
          [1, 'Very nervous; unable to carry the call effectively.'],
        ]
      },
      {
        title: 'Communication Skills',
        col: 0,
        rows: [
          [5, 'Engages naturally, listens actively, responds appropriately, and conveys empathy.'],
          [4, 'Communicates well with minor gaps in engagement or listening.'],
          [3, 'Adequate communication but lacks warmth or clarity.'],
          [2, 'Struggles to connect or respond effectively.'],
          [1, 'Communication is ineffective or confusing'],
        ]
      },
      {
        title: 'Call Guidance / Flow',
        col: 1,
        rows: [
          [5, 'Leads the call smoothly, sets direction, and keeps control of the conversation.'],
          [4, 'Guides the call with minor lapses in flow.'],
          [3, 'Provides some guidance but call feels reactive.'],
          [2, 'Struggles to guide; call feels scattered.'],
          [1, 'No guidance; call lacks structure.'],
        ]
      },
    ];

    const pairs = [[criteria[0], criteria[1]], [criteria[2], criteria[3]], [criteria[4], criteria[5]]];

    pairs.forEach(([left, right]) => {
      sectionTitle(left.title, colL, y);
      sectionTitle(right.title, colR, y);
      y += 5;

      let yL = y;
      let yR = y;

      left.rows.forEach(([score, desc]) => {
        yL = scoreRow(score, desc, colL, yL) + 1;
      });
      right.rows.forEach(([score, desc]) => {
        yR = scoreRow(score, desc, colR, yR) + 1;
      });

      y = Math.max(yL, yR) + 6;
    });

    // ── Scoring Box ───────────────────────────────────────────
    y += 2;
    doc.setDrawColor(...BLACK);
    doc.setLineWidth(0.6);
    const boxH = 38;
    doc.rect(12, y, pageW - 24, boxH);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...BLACK);
    doc.text('Scoring', 15, y + 6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    const scoringLines = [
      'Total Possible Score: 30 points (6 criteria \u00d7 5 points each)',
      'Interpretation:',
      '26\u201330: Outstanding \u2013 Strong candidate',
      '21\u201325: Good \u2013 Suitable with minor improvements',
      '16\u201320: Fair \u2013 Needs development',
    ];
    let sy = y + 12;
    scoringLines.forEach(line => {
      doc.text(line, 15, sy);
      sy += 5;
    });

    const scoringRight = [
      '11\u201315: Poor \u2013 Significant gaps',
      '\u226410: Very Poor \u2013 Not recommended',
    ];
    let sr = y + 22;
    scoringRight.forEach(line => {
      doc.text(line, 110, sr);
      sr += 5;
    });

    // ── Footer ────────────────────────────────────────────────
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text('HireImpact  |  Applicant Evaluation Form  |  Confidential', pageW / 2, pageH - 6, { align: 'center' });

    doc.save(`${applicant.first_name}_${applicant.last_name}_EvaluationForm.pdf`);
  };

  // Compute Summary KPIs
  const totalApplicants = data.length;
  const completedCount = data.filter(row => {
    const st = testStatuses[String(row.id)];
    const isWeb = Boolean(st?.is_web_developer || (row.applied_position || '').toLowerCase().includes('web'));
    const total = isWeb ? 1 : 4;
    return statusScore(st) === total;
  }).length;
  const inProgressCount = totalApplicants - completedCount;
  const webDevCount = data.filter(row => {
    const st = testStatuses[String(row.id)];
    return Boolean(st?.is_web_developer || (row.applied_position || '').toLowerCase().includes('web'));
  }).length;
  const agentCount = totalApplicants - webDevCount;

  const filteredData = data.filter(row => {
    const q = search.toLowerCase();
    const fullName = `${row.first_name} ${row.last_name}`.toLowerCase();
    const email = (row.email || '').toLowerCase();
    const matchesSearch = fullName.includes(q) || email.includes(q);
    if (!matchesSearch) return false;

    const st = testStatuses[String(row.id)];
    const isWeb = Boolean(st?.is_web_developer || (row.applied_position || '').toLowerCase().includes('web'));
    const total = isWeb ? 1 : 4;
    const isDone = statusScore(st) === total;

    if (activeFilter === 'completed') return isDone;
    if (activeFilter === 'in_progress') return !isDone;
    if (activeFilter === 'agent') return !isWeb;
    if (activeFilter === 'web_dev') return isWeb;
    return true;
  });

  const filterTabs = [
    { id: 'all', label: `All (${totalApplicants})` },
    { id: 'completed', label: `Completed (${completedCount})` },
    { id: 'in_progress', label: `In Progress (${inProgressCount})` },
    { id: 'agent', label: `Agent Track (${agentCount})` },
    { id: 'web_dev', label: `Web Dev Track (${webDevCount})` },
  ];

  return (
    <div className="animate-fade-in">
      <div className="admin-header-bar flex justify-between items-center mb-lg" style={{ flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 className="admin-page-title text-gradient" style={{ fontSize: '2rem' }}>All Applicants</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>
            Registered candidate roster, assessment pipeline progress, test reports, and printable evaluation forms.
          </p>
        </div>

        <div className="admin-header-actions" style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <div className="admin-search-box" style={{ position: 'relative', width: '260px' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="Search name or email..." 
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
          <div className="pill" style={{ background: 'linear-gradient(135deg, #2563EB, #DC2626)', color: 'white', border: 'none', fontWeight: 700 }}>
            {filteredData.length} Shown
          </div>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '20px' }}>
        <div className="glass-panel" style={{ padding: '18px 20px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(59, 130, 246, 0.12)', color: 'var(--accent-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Users size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.73rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Total Registered</div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-main)' }}>{totalApplicants}</div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '18px 20px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.12)', color: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <CheckCircle2 size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.73rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Completed Pipeline</div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#10B981' }}>{completedCount}</div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '18px 20px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.12)', color: '#F59E0B', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Clock size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.73rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>In Progress</div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#F59E0B' }}>{inProgressCount}</div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '18px 20px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(6, 182, 212, 0.12)', color: '#06B6D4', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Code size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.73rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Track Breakdown</div>
            <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '2px' }}>
              {agentCount} Agents <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>|</span> <span style={{ color: '#06B6D4' }}>{webDevCount} Devs</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
        {filterTabs.map(tab => {
          const active = activeFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveFilter(tab.id)}
              style={{
                padding: '7px 14px',
                borderRadius: '10px',
                fontSize: '0.82rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                background: active ? 'var(--accent-blue)' : 'var(--bg-secondary)',
                color: active ? '#FFFFFF' : 'var(--text-secondary)',
                border: `1px solid ${active ? 'var(--accent-blue)' : 'var(--border-color)'}`,
                boxShadow: active ? '0 4px 12px rgba(37, 99, 235, 0.25)' : 'none'
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      
      <div className="glass-panel" style={{ overflowX: 'auto', borderRadius: '18px' }}>
        <table className="enterprise-table">
          <thead>
            <tr>
              <th>Applicant</th>
              <th>Contact Info</th>
              <th>Date Applied</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.map(row => {
              const st = testStatuses[String(row.id)];
              return (
              <React.Fragment key={row.id}>
                {/* Main Row */}
                <tr 
                  style={{ background: expandedId === row.id ? 'var(--bg-subtle)' : 'transparent', cursor: 'pointer', transition: 'all 0.2s' }} 
                  onClick={() => toggleExpand(row.id)}
                >
                  <td>
                    <div className="flex items-center gap-sm">
                      <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.14)', border: '1px solid rgba(59, 130, 246, 0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-blue)' }}>
                        <User size={20} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <span>{row.first_name} {row.last_name}</span>
                          <span style={{
                            fontSize: '0.72rem',
                            padding: '2px 8px',
                            borderRadius: '12px',
                            background: (row.applied_position || '').toLowerCase().includes('web') ? 'rgba(6, 182, 212, 0.12)' : 'rgba(59, 130, 246, 0.12)',
                            color: (row.applied_position || '').toLowerCase().includes('web') ? '#0891b2' : 'var(--accent-blue)',
                            border: `1px solid ${(row.applied_position || '').toLowerCase().includes('web') ? 'rgba(6, 182, 212, 0.28)' : 'rgba(59, 130, 246, 0.28)'}`,
                            fontWeight: 700
                          }}>
                            {row.applied_position || 'Agent'}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>ID: #{row.id}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 500, color: 'var(--text-main)' }}>{row.email}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{row.phone_number || 'No phone'}</div>
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    {new Date(row.created_at).toLocaleDateString()}
                  </td>
                  <td>
                    <StatusBadge status={st} />
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                      <button 
                        title="Download Evaluation Form (PDF)"
                        className="btn btn-outline" 
                        style={{ padding: '8px', borderColor: 'var(--border-strong)', color: '#10B981' }}
                        onClick={(e) => handleEvalForm(e, row)}
                      >
                        <ClipboardList size={18} />
                      </button>
                      <button 
                        title="Download Test Result"
                        className="btn btn-outline" 
                        style={{ padding: '8px', borderColor: 'var(--border-strong)', color: 'var(--text-main)' }}
                        onClick={(e) => handleDownload(e, row)}
                      >
                        <Download size={18} />
                      </button>
                      <button 
                        title="Delete Applicant"
                        className="btn btn-outline" 
                        style={{ padding: '8px', borderColor: 'var(--border-strong)', color: '#EF4444' }}
                        onClick={(e) => handleDelete(e, row.id, `${row.first_name} ${row.last_name}`)}
                      >
                        <Trash2 size={18} />
                      </button>
                      <button 
                        title={expandedId === row.id ? "Hide Details" : "View Details"}
                        className="btn btn-outline" 
                        style={{ padding: '8px', borderColor: 'var(--border-strong)', color: expandedId === row.id ? 'var(--accent-blue)' : 'var(--text-main)', background: expandedId === row.id ? 'rgba(59, 130, 246, 0.12)' : 'transparent' }}
                      >
                        {expandedId === row.id ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </td>
                </tr>

                {/* Expanded Details Row */}
                {expandedId === row.id && (
                  <tr style={{ background: 'var(--bg-tertiary)', borderBottom: '1px solid var(--border-color)' }}>
                    <td colSpan="5" className="admin-applicant-expanded-td" style={{ padding: '28px' }}>

                      {/* ── Assessment Pipeline Status ── */}
                      {(() => {
                        const isWeb = Boolean(st?.is_web_developer);
                        const steps = isWeb 
                          ? [{ key: 'coding', label: 'Practical Assessment', icon: Code, color: '#0284c7' }]
                          : TEST_STEPS;
                        const score = statusScore(st);
                        const total = isWeb ? 1 : 4;
                        const isComplete = score === total;

                        return (
                          <div style={{ marginBottom: '20px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '20px 24px', boxShadow: 'var(--shadow-sm)' }}>
                            <h4 style={{ color: 'var(--accent-indigo)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px', fontSize: '1rem' }}>
                              <Activity size={18} /> Assessment Pipeline
                              <span style={{ marginLeft: 'auto', fontSize: '0.8rem', fontWeight: 700,
                                color: isComplete ? '#10B981' : score >= 1 ? '#F59E0B' : 'var(--text-muted)' }}>
                                {score} / {total} completed {isWeb ? '(Web Dev)' : ''}
                              </span>
                            </h4>
                            <div className="admin-pipeline-grid" style={{ display: 'grid', gridTemplateColumns: `repeat(${steps.length}, 1fr)`, gap: '12px' }}>
                              {steps.map((step) => {
                                const StepIcon = step.icon;
                                const done = st && st[step.key];
                                return (
                                  <div key={step.key} style={{
                                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px',
                                    padding: '14px 10px', borderRadius: '14px', textAlign: 'center',
                                    background: done ? step.color + '14' : 'var(--bg-subtle)',
                                    border: `1px solid ${done ? step.color + '45' : 'var(--border-color)'}`,
                                    transition: 'all 0.3s'
                                  }}>
                                    <div style={{
                                      width: '36px', height: '36px', borderRadius: '50%',
                                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                                      background: done ? step.color + '25' : 'var(--bg-secondary)',
                                      color: done ? step.color : 'var(--text-muted)'
                                    }}>
                                      <StepIcon size={17} />
                                    </div>
                                    <div style={{ fontSize: '0.78rem', fontWeight: 700, color: done ? 'var(--text-main)' : 'var(--text-muted)', lineHeight: 1.3 }}>
                                      {step.label}
                                    </div>
                                    <div style={{
                                      fontSize: '0.68rem', fontWeight: 700,
                                      padding: '2px 8px', borderRadius: '10px',
                                      background: done 
                                        ? step.color + '20' 
                                        : (step.key === 'coding' && st?.coding_status === 'time_out')
                                          ? 'rgba(239, 68, 68, 0.14)'
                                          : (step.key === 'coding' && st?.coding_status === 'in_progress')
                                            ? 'rgba(16, 185, 129, 0.14)'
                                            : 'var(--bg-secondary)',
                                      color: done 
                                        ? step.color 
                                        : (step.key === 'coding' && st?.coding_status === 'time_out')
                                          ? '#EF4444'
                                          : (step.key === 'coding' && st?.coding_status === 'in_progress')
                                            ? '#10B981'
                                            : 'var(--text-muted)'
                                    }}>
                                      {done 
                                        ? '✓ Completed' 
                                        : (step.key === 'coding' && st?.coding_status === 'time_out')
                                          ? `⚠️ Ran Out of Time (${Math.floor((st?.coding_elapsed || 0) / 60)}m)`
                                          : (step.key === 'coding' && st?.coding_status === 'in_progress')
                                            ? `● In Progress (${Math.floor((st?.coding_elapsed || 0) / 60)}m)`
                                            : 'Pending'}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                            {/* Progress bar */}
                            <div style={{ marginTop: '14px', height: '5px', borderRadius: '4px', background: 'var(--bg-subtle)', overflow: 'hidden' }}>
                              <div style={{
                                height: '100%',
                                width: `${(score / total) * 100}%`,
                                borderRadius: '4px',
                                background: isComplete ? 'linear-gradient(90deg,#10B981,#34D399)'
                                  : 'linear-gradient(90deg,#0EA5E9,#38BDF8)',
                                transition: 'width 0.6s ease'
                              }} />
                            </div>
                          </div>
                        );
                      })()}

                      {/* ── Registration Details ── */}
                      <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '22px 24px', boxShadow: 'var(--shadow-sm)' }}>
                        <h4 style={{ color: 'var(--accent-blue)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', fontSize: '1rem' }}>
                          <BadgeCheck size={18} /> Registration Details
                        </h4>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                          {/* Full Name */}
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                            <div style={{ background: 'rgba(59, 130, 246, 0.12)', borderRadius: '8px', padding: '8px', flexShrink: 0 }}>
                              <User size={15} style={{ color: 'var(--accent-blue)', display: 'block' }} />
                            </div>
                            <div>
                              <p style={{ color: 'var(--text-muted)', fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>Full Name</p>
                              <p style={{ color: 'var(--text-main)', fontWeight: 600, fontSize: '0.95rem', margin: 0 }}>{row.first_name} {row.last_name}</p>
                            </div>
                          </div>
                          {/* Email */}
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                            <div style={{ background: 'rgba(59, 130, 246, 0.12)', borderRadius: '8px', padding: '8px', flexShrink: 0 }}>
                              <Mail size={15} style={{ color: 'var(--accent-blue)', display: 'block' }} />
                            </div>
                            <div>
                              <p style={{ color: 'var(--text-muted)', fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>Email Address</p>
                              <p style={{ color: 'var(--text-main)', fontWeight: 500, fontSize: '0.95rem', margin: 0 }}>{row.email || '—'}</p>
                            </div>
                          </div>
                          {/* Phone */}
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                            <div style={{ background: 'rgba(59, 130, 246, 0.12)', borderRadius: '8px', padding: '8px', flexShrink: 0 }}>
                              <Phone size={15} style={{ color: 'var(--accent-blue)', display: 'block' }} />
                            </div>
                            <div>
                              <p style={{ color: 'var(--text-muted)', fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>Contact Number</p>
                              <p style={{ color: 'var(--text-main)', fontWeight: 500, fontSize: '0.95rem', margin: 0 }}>{row.phone_number || '—'}</p>
                            </div>
                          </div>
                          {/* Address */}
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                            <div style={{ background: 'rgba(59, 130, 246, 0.12)', borderRadius: '8px', padding: '8px', flexShrink: 0 }}>
                              <MapPin size={15} style={{ color: 'var(--accent-blue)', display: 'block' }} />
                            </div>
                            <div>
                              <p style={{ color: 'var(--text-muted)', fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>Address</p>
                              <p style={{ color: 'var(--text-main)', fontWeight: 500, fontSize: '0.95rem', margin: 0 }}>{row.address || '—'}</p>
                            </div>
                          </div>
                          {/* Date Registered */}
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                            <div style={{ background: 'rgba(59, 130, 246, 0.12)', borderRadius: '8px', padding: '8px', flexShrink: 0 }}>
                              <Calendar size={15} style={{ color: 'var(--accent-blue)', display: 'block' }} />
                            </div>
                            <div>
                              <p style={{ color: 'var(--text-muted)', fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>Date Registered</p>
                              <p style={{ color: 'var(--text-main)', fontWeight: 500, fontSize: '0.95rem', margin: 0 }}>{new Date(row.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                            </div>
                          </div>
                        </div>
                      </div>

                    </td>
                  </tr>
                )}
              </React.Fragment>
              );
            })}
            {filteredData.length === 0 && (
              <tr>
                <td colSpan="5" style={{ padding: '64px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <Users size={64} className="mx-auto mb-md" style={{ opacity: 0.2 }} />
                  <div style={{ fontSize: '1.1rem' }}>No matching applicants found.</div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
