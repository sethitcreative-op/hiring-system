import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  PhoneCall, User, Mail, Phone, Calendar, CheckCircle2, 
  AlertCircle, Edit3, Trash2, Download, Search, X, Save, 
  CheckSquare, Square, Award, Clock, FileText, ChevronRight
} from 'lucide-react';
import jsPDF from 'jspdf';

const CRITERIA_DATA = [
  {
    key: 'clarity_of_english',
    title: 'Clarity of English',
    options: [
      { score: 5, text: 'Speaks fluently with clear pronunciation; no noticeable grammar or vocabulary issues.' },
      { score: 4, text: 'Mostly clear; minor errors that don’t affect understanding.' },
      { score: 3, text: 'Understandable but with frequent grammar or pronunciation mistakes.' },
      { score: 2, text: 'Hard to follow; frequent errors that affect comprehension.' },
      { score: 1, text: 'Communication is unclear and difficult to understand' },
    ]
  },
  {
    key: 'pronunciation_enunciation',
    title: 'Pronunciation & Enunciation',
    options: [
      { score: 5, text: 'Pronounces words correctly; enunciates sounds of letters clearly.' },
      { score: 4, text: 'Minor mispronunciations but overall understandable.' },
      { score: 3, text: 'Frequent mispronunciations; sometimes unclear.' },
      { score: 2, text: 'Many words mispronounced; difficult to follow.' },
      { score: 1, text: 'Pronunciation consistently hinders understanding.' },
    ]
  },
  {
    key: 'consistency',
    title: 'Consistency',
    options: [
      { score: 5, text: 'Maintains steady tone, pace, and professionalism throughout the call.' },
      { score: 4, text: 'Minor lapses in tone or pace but overall consistent.' },
      { score: 3, text: 'Noticeable inconsistencies in delivery or professionalism.' },
      { score: 2, text: 'Frequently inconsistent; tone or pace distracts from the call.' },
      { score: 1, text: 'Highly inconsistent; call feels disorganized' },
    ]
  },
  {
    key: 'confidence',
    title: 'Confidence',
    options: [
      { score: 5, text: 'Speaks with assurance, calmness, and authority; no hesitation.' },
      { score: 4, text: 'Generally confident with minor hesitation.' },
      { score: 3, text: 'Some nervousness noticeable but manages through.' },
      { score: 2, text: 'Lacks confidence; frequent hesitation or uncertainty.' },
      { score: 1, text: 'Very nervous; unable to carry the call effectively.' },
    ]
  },
  {
    key: 'communication_skills',
    title: 'Communication Skills',
    options: [
      { score: 5, text: 'Engages naturally, listens actively, responds appropriately, and conveys empathy.' },
      { score: 4, text: 'Communicates well with minor gaps in engagement or listening.' },
      { score: 3, text: 'Adequate communication but lacks warmth or clarity.' },
      { score: 2, text: 'Struggles to connect or respond effectively.' },
      { score: 1, text: 'Communication is ineffective or confusing' },
    ]
  },
  {
    key: 'call_guidance_flow',
    title: 'Call Guidance / Flow',
    options: [
      { score: 5, text: 'Leads the call smoothly, sets direction, and keeps control of the conversation.' },
      { score: 4, text: 'Guides the call with minor lapses in flow.' },
      { score: 3, text: 'Provides some guidance but call feels reactive.' },
      { score: 2, text: 'Struggles to guide; call feels scattered.' },
      { score: 1, text: 'No guidance; call lacks structure.' },
    ]
  }
];

const getInterpretation = (score) => {
  if (score >= 26) return { text: 'Outstanding – Strong candidate', color: '#10B981', bg: 'rgba(16, 185, 129, 0.15)' };
  if (score >= 21) return { text: 'Good – Suitable with minor improvements', color: '#3B82F6', bg: 'rgba(59, 130, 246, 0.15)' };
  if (score >= 16) return { text: 'Fair – Needs development', color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.15)' };
  if (score >= 11) return { text: 'Poor – Significant gaps', color: '#EF4444', bg: 'rgba(239, 68, 68, 0.15)' };
  return { text: 'Very Poor – Not recommended', color: '#9CA3AF', bg: 'rgba(156, 163, 175, 0.15)' };
};

export default function MockCallEvaluation() {
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    evaluation_id: null,
    applicant_id: null,
    evaluator_name: '',
    clarity_of_english: 0,
    pronunciation_enunciation: 0,
    consistency: 0,
    confidence: 0,
    communication_skills: 0,
    call_guidance_flow: 0,
    notes: ''
  });

  const fetchApplicants = () => {
    setLoading(true);
    fetch('/backend/api/admin/get_mock_call_evaluations.php')
      .then(res => res.json())
      .then(d => {
        setApplicants(d.data || []);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load applicants:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchApplicants();
  }, []);

  const openCreateModal = (applicant) => {
    setSelectedApplicant(applicant);
    setFormData({
      evaluation_id: null,
      applicant_id: applicant.applicant_id,
      evaluator_name: '',
      clarity_of_english: 0,
      pronunciation_enunciation: 0,
      consistency: 0,
      confidence: 0,
      communication_skills: 0,
      call_guidance_flow: 0,
      notes: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (applicant) => {
    setSelectedApplicant(applicant);
    setFormData({
      evaluation_id: applicant.evaluation_id,
      applicant_id: applicant.applicant_id,
      evaluator_name: applicant.evaluator_name || '',
      clarity_of_english: Number(applicant.clarity_of_english) || 0,
      pronunciation_enunciation: Number(applicant.pronunciation_enunciation) || 0,
      consistency: Number(applicant.consistency) || 0,
      confidence: Number(applicant.confidence) || 0,
      communication_skills: Number(applicant.communication_skills) || 0,
      call_guidance_flow: Number(applicant.call_guidance_flow) || 0,
      notes: applicant.notes || ''
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedApplicant(null);
  };

  const handleScoreSelect = (criterionKey, score) => {
    setFormData(prev => ({
      ...prev,
      [criterionKey]: prev[criterionKey] === score ? 0 : score
    }));
  };

  const totalScore = (
    (formData.clarity_of_english || 0) +
    (formData.pronunciation_enunciation || 0) +
    (formData.consistency || 0) +
    (formData.confidence || 0) +
    (formData.communication_skills || 0) +
    (formData.call_guidance_flow || 0)
  );

  const interpretation = getInterpretation(totalScore);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.evaluator_name.trim()) {
      alert('Please input Evaluator Name.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/backend/api/admin/save_mock_call_evaluation.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          total_score: totalScore,
          interpretation: interpretation.text
        })
      });
      const result = await res.json();
      if (res.ok) {
        alert('Evaluation saved successfully!');
        closeModal();
        fetchApplicants();
      } else {
        alert(result.message || 'Failed to save evaluation.');
      }
    } catch (err) {
      console.error(err);
      alert('Error saving evaluation: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (applicant) => {
    if (!window.confirm(`Are you sure you want to delete the Mock Call Evaluation for ${applicant.first_name} ${applicant.last_name}?`)) {
      return;
    }

    try {
      const res = await fetch('/backend/api/admin/delete_mock_call_evaluation.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: applicant.evaluation_id,
          applicant_id: applicant.applicant_id
        })
      });
      if (res.ok) {
        alert('Evaluation deleted successfully.');
        fetchApplicants();
      } else {
        alert('Failed to delete evaluation.');
      }
    } catch (err) {
      console.error(err);
      alert('Error deleting evaluation.');
    }
  };

  const handleDownloadFilledPDF = (applicant) => {
    const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const fullName = `${applicant.first_name} ${applicant.last_name}`;

    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, pageW, pageH, 'F');

    const GREEN = [0, 128, 0];
    const BLACK = [0, 0, 0];
    const LGRAY = [200, 200, 200];
    const DKGRAY = [60, 60, 60];

    doc.setDrawColor(...LGRAY);
    doc.setLineWidth(0.4);
    doc.rect(8, 8, pageW - 16, pageH - 16);

    let y = 16;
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
    doc.setFont('helvetica', 'bold');
    doc.text(`${applicant.total_score || 0} / 30`, 160, y - 1);
    doc.setFont('helvetica', 'normal');

    y += 7;
    doc.text('Evaluator:', 12, y);
    doc.line(30, y, 120, y);
    if (applicant.evaluator_name) {
      doc.text(applicant.evaluator_name, 32, y - 1);
    }

    y += 8;

    if (applicant.notes) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(...GREEN);
      doc.text('Evaluator Notes:', 12, y);
      
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9);
      doc.setTextColor(...DKGRAY);
      const noteLines = doc.splitTextToSize(applicant.notes, pageW - 24);
      doc.text(noteLines, 12, y + 5);
      y += (noteLines.length * 4) + 8;
    } else {
      y += 4;
    }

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

    const scoreRow = (score, desc, x, curY, isChecked) => {
      doc.setDrawColor(...GREEN);
      doc.setLineWidth(0.4);
      doc.rect(x, curY - 3.5, 4, 4);

      if (isChecked) {
        doc.setFillColor(...GREEN);
        doc.rect(x + 0.8, curY - 2.7, 2.4, 2.4, 'F');
      }

      doc.setTextColor(...DKGRAY);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text(String(score), x + 5.5, curY);
      doc.setFont('helvetica', 'normal');

      const lines = doc.splitTextToSize(desc, colW - 14);
      doc.text(lines, x + 10, curY);
      return curY + (lines.length * 4.5);
    };

    const criteriaPairs = [
      [CRITERIA_DATA[0], CRITERIA_DATA[1]],
      [CRITERIA_DATA[2], CRITERIA_DATA[3]],
      [CRITERIA_DATA[4], CRITERIA_DATA[5]]
    ];

    criteriaPairs.forEach(([left, right]) => {
      sectionTitle(left.title, colL, y);
      sectionTitle(right.title, colR, y);
      y += 5;

      let yL = y;
      let yR = y;

      const leftScore = Number(applicant[left.key]) || 0;
      const rightScore = Number(applicant[right.key]) || 0;

      left.options.forEach(opt => {
        yL = scoreRow(opt.score, opt.text, colL, yL, leftScore === opt.score) + 1;
      });
      right.options.forEach(opt => {
        yR = scoreRow(opt.score, opt.text, colR, yR, rightScore === opt.score) + 1;
      });

      y = Math.max(yL, yR) + 6;
    });

    y += 2;
    doc.setDrawColor(...BLACK);
    doc.setLineWidth(0.6);
    doc.rect(12, y, pageW - 24, 38);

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

    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text('HireImpact  |  Applicant Mock Call Evaluation  |  Confidential', pageW / 2, pageH - 6, { align: 'center' });

    doc.save(`${applicant.first_name}_${applicant.last_name}_MockCallEvaluation.pdf`);
  };

  const filteredApplicants = applicants.filter(a => {
    const query = search.toLowerCase();
    const fullName = `${a.first_name} ${a.last_name}`.toLowerCase();
    const email = (a.email || '').toLowerCase();
    return fullName.includes(query) || email.includes(query);
  });

  const evaluatedCount = applicants.filter(a => a.evaluation_id).length;
  const pendingCount = applicants.length - evaluatedCount;

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '40px' }}>
      {/* Header */}
      <div className="admin-header-bar flex justify-between items-center mb-lg" style={{ flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 className="admin-page-title text-gradient" style={{ fontSize: '2rem', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <PhoneCall size={30} style={{ color: '#60A5FA' }} /> Mock Call Evaluation
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '4px' }}>
            Manage applicant mock call scoring, evaluations, and performance records.
          </p>
        </div>

        {/* Search bar */}
        <div className="admin-search-box" style={{ position: 'relative', width: '300px' }}>
          <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            placeholder="Search by applicant or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field"
            style={{
              padding: '10px 14px 10px 40px',
              borderRadius: '12px',
              fontSize: '0.9rem',
            }}
          />
        </div>
      </div>

      {/* Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', borderRadius: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(96,165,250,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60A5FA' }}>
            <User size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.6rem', fontWeight: 700 }}>{applicants.length}</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Total Applicants</div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', borderRadius: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16,185,129,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10B981' }}>
            <CheckCircle2 size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#10B981' }}>{evaluatedCount}</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Evaluations Completed</div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', borderRadius: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(245,158,11,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#F59E0B' }}>
            <Clock size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#F59E0B' }}>{pendingCount}</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Pending Evaluation</div>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="glass-panel" style={{ overflowX: 'auto', borderRadius: '16px' }}>
        <table className="enterprise-table">
          <thead>
            <tr>
              <th>Applicant</th>
              <th>Contact Info</th>
              <th>Mock Call Status</th>
              <th>Evaluator</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredApplicants.map(row => {
              const hasEval = Boolean(row.evaluation_id);
              const score = Number(row.total_score) || 0;
              const interp = getInterpretation(score);

              return (
                <tr key={row.applicant_id}>
                  {/* Applicant */}
                  <td>
                    <div className="flex items-center gap-sm">
                      <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.14)', border: '1px solid rgba(59, 130, 246, 0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-blue)' }}>
                        <User size={20} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '1.02rem' }}>
                          {row.first_name} {row.last_name}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                          ID: #{row.applicant_id}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Contact */}
                  <td>
                    <div style={{ fontWeight: 500, fontSize: '0.92rem', color: 'var(--text-main)' }}>{row.email}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{row.phone_number || 'No phone'}</div>
                  </td>

                  {/* Status / Score */}
                  <td>
                    {hasEval ? (
                      <div>
                        <span 
                          className="pill" 
                          style={{ 
                            background: interp.bg, 
                            color: interp.color, 
                            border: `1px solid ${interp.color}40`,
                            fontWeight: 700,
                            padding: '4px 10px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px'
                          }}
                        >
                          <CheckCircle2 size={13} /> {score} / 30 Points
                        </span>
                        <div style={{ fontSize: '0.8rem', color: interp.color, marginTop: '4px', fontWeight: 600 }}>
                          {row.interpretation || interp.text}
                        </div>
                      </div>
                    ) : (
                      <span 
                        className="pill" 
                        style={{ 
                          background: 'var(--bg-subtle)', 
                          color: 'var(--text-muted)', 
                          border: '1px solid var(--border-color)',
                          padding: '4px 10px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}
                      >
                        <Clock size={13} /> Not Evaluated
                      </span>
                    )}
                  </td>

                  {/* Evaluator */}
                  <td style={{ color: row.evaluator_name ? 'var(--text-main)' : 'var(--text-muted)', fontSize: '0.9rem', fontWeight: row.evaluator_name ? 600 : 400 }}>
                    {row.evaluator_name || '—'}
                  </td>

                  {/* Actions on the right */}
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', alignItems: 'center' }}>
                      {!hasEval ? (
                        <button 
                          className="btn btn-primary"
                          style={{
                            padding: '8px 14px',
                            fontSize: '0.85rem',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            background: 'linear-gradient(135deg, #10B981, #059669)',
                            border: 'none',
                            fontWeight: 600,
                            boxShadow: '0 4px 12px rgba(16,185,129,0.25)'
                          }}
                          onClick={() => openCreateModal(row)}
                        >
                          <FileText size={15} /> Create Evaluation Form
                        </button>
                      ) : (
                        <>
                          <button 
                            title="Download Filled PDF"
                            className="btn btn-outline"
                            style={{ padding: '8px', borderColor: 'var(--border-strong)', color: '#10B981' }}
                            onClick={() => handleDownloadFilledPDF(row)}
                          >
                            <Download size={17} />
                          </button>
                          <button 
                            title="Edit Evaluation"
                            className="btn btn-outline"
                            style={{ padding: '8px', borderColor: 'var(--border-strong)', color: 'var(--accent-blue)' }}
                            onClick={() => openEditModal(row)}
                          >
                            <Edit3 size={17} />
                          </button>
                          <button 
                            title="Delete Evaluation"
                            className="btn btn-outline"
                            style={{ padding: '8px', borderColor: 'var(--border-strong)', color: '#EF4444' }}
                            onClick={() => handleDelete(row)}
                          >
                            <Trash2 size={17} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}

            {filteredApplicants.length === 0 && !loading && (
              <tr>
                <td colSpan="5" style={{ padding: '64px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <PhoneCall size={56} className="mx-auto mb-md" style={{ opacity: 0.2 }} />
                  <div style={{ fontSize: '1.15rem' }}>No applicants found.</div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Interactive Evaluation Form Modal */}
      {isModalOpen && selectedApplicant && createPortal(
        <div className="admin-modal-overlay" style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.65)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          zIndex: 99999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
          boxSizing: 'border-box',
          overflowY: 'auto',
        }}>
          <div className="glass-panel admin-eval-modal" style={{
            background: 'var(--bg-secondary)',
            borderRadius: '20px',
            width: '100%',
            maxWidth: '850px',
            maxHeight: '90vh',
            margin: 'auto',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
            flexShrink: 0,
          }}>
            {/* Modal Header */}
            <div style={{
              padding: '20px 28px',
              borderBottom: '1px solid var(--border-color)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'var(--bg-tertiary)',
              borderTopLeftRadius: '20px',
              borderTopRightRadius: '20px'
            }}>
              <div>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 700, margin: 0, color: 'var(--text-main)' }}>
                  {formData.evaluation_id ? 'Edit Mock Call Evaluation' : 'Create Mock Call Evaluation'}
                </h3>
                <p style={{ margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                  Evaluate candidate phone performance against standard BPO rubrics.
                </p>
              </div>
              <button 
                onClick={closeModal}
                style={{ background: 'transparent', border: 'none', color: '#94A3B8', cursor: 'pointer', padding: '6px' }}
              >
                <X size={22} />
              </button>
            </div>

            {/* Modal Body - Scrollable */}
            <div className="admin-modal-body" style={{ padding: '24px 28px', overflowY: 'auto', flex: 1 }}>
              {/* Top Form Fields: Applicant Name, Evaluator, Total Score */}
              <div style={{
                background: 'var(--bg-main)',
                border: '1px solid var(--border-color)',
                borderRadius: '16px',
                padding: '20px',
                marginBottom: '24px',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '16px',
                alignItems: 'center'
              }}>
                <div>
                  <label style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.82rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>
                    Applicant's Name
                  </label>
                  <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>
                    {selectedApplicant.first_name} {selectedApplicant.last_name}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>ID: #{selectedApplicant.applicant_id}</div>
                </div>

                <div>
                  <label style={{ display: 'block', color: '#60A5FA', fontSize: '0.82rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>
                    Evaluator Name <span style={{ color: '#EF4444' }}>*</span>
                  </label>
                  <input 
                    type="text" 
                    placeholder="Enter evaluator's full name..."
                    value={formData.evaluator_name}
                    onChange={(e) => setFormData({ ...formData, evaluator_name: e.target.value })}
                    className="input-field"
                    style={{
                      padding: '10px 14px',
                      borderRadius: '10px',
                      fontSize: '0.95rem',
                    }}
                    required
                  />
                </div>

                <div>
                  <label style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.82rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>
                    Total Score & Assessment
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ fontSize: '1.4rem', fontWeight: 800, color: interpretation.color }}>
                      {totalScore} <span style={{ fontSize: '0.95rem', fontWeight: 500, color: 'var(--text-muted)' }}>/ 30</span>
                    </div>
                    <span 
                      className="pill" 
                      style={{ 
                        background: interpretation.bg, 
                        color: interpretation.color, 
                        border: `1px solid ${interpretation.color}40`,
                        fontSize: '0.78rem',
                        fontWeight: 600
                      }}
                    >
                      {interpretation.text.split('–')[0]}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {interpretation.text}
                  </div>
                </div>
              </div>

              {/* Optional Notes Section */}
              <div style={{
                background: 'var(--bg-main)',
                border: '1px solid var(--border-color)',
                borderRadius: '16px',
                padding: '20px',
                marginBottom: '24px'
              }}>
                <label style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.82rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '8px' }}>
                  Evaluator Notes (Optional)
                </label>
                <textarea 
                  placeholder="Add any specific observations or comments regarding the applicant's performance..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="input-field"
                  style={{
                    padding: '12px 14px',
                    borderRadius: '10px',
                    fontSize: '0.95rem',
                    minHeight: '80px',
                    resize: 'vertical',
                    fontFamily: 'inherit'
                  }}
                />
              </div>

              {/* 6 Criteria Grid */}
              <div className="admin-criteria-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px', marginBottom: '24px' }}>
                {CRITERIA_DATA.map(criterion => {
                  const currentScore = formData[criterion.key] || 0;

                  return (
                    <div 
                      key={criterion.key}
                      style={{
                        background: 'var(--bg-main)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '16px',
                        padding: '18px'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                        <h4 style={{ color: '#10B981', margin: 0, fontSize: '1rem', fontWeight: 700 }}>
                          {criterion.title}
                        </h4>
                        <span style={{ 
                          fontSize: '0.85rem', 
                          fontWeight: 700, 
                          color: currentScore > 0 ? '#10B981' : 'var(--text-muted)',
                          background: currentScore > 0 ? 'rgba(16, 185, 129, 0.15)' : 'var(--bg-secondary)',
                          padding: '2px 8px',
                          borderRadius: '6px'
                        }}>
                          {currentScore > 0 ? `${currentScore} / 5 Points` : 'Select score'}
                        </span>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {criterion.options.map(opt => {
                          const isSelected = currentScore === opt.score;

                          return (
                            <div
                              key={opt.score}
                              onClick={() => handleScoreSelect(criterion.key, opt.score)}
                              style={{
                                display: 'flex',
                                alignItems: 'flex-start',
                                gap: '10px',
                                padding: '10px 12px',
                                borderRadius: '10px',
                                background: isSelected ? 'rgba(16, 185, 129, 0.12)' : 'var(--bg-secondary)',
                                border: isSelected ? '1px solid #10B981' : '1px solid var(--border-color)',
                                cursor: 'pointer',
                                transition: 'all 0.15s ease'
                              }}
                            >
                              <div style={{ marginTop: '2px', color: isSelected ? '#10B981' : 'var(--text-muted)', flexShrink: 0 }}>
                                {isSelected ? <CheckSquare size={18} /> : <Square size={18} />}
                              </div>
                              <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  <span style={{ 
                                    fontWeight: 700, 
                                    fontSize: '0.9rem', 
                                    color: isSelected ? '#10B981' : 'var(--text-main)' 
                                  }}>
                                    [{opt.score}]
                                  </span>
                                  <span style={{ 
                                    fontSize: '0.85rem', 
                                    color: isSelected ? 'var(--text-main)' : 'var(--text-muted)',
                                    lineHeight: 1.35
                                  }}>
                                    {opt.text}
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Scoring Interpretation Box (mirrors screenshot) */}
              <div style={{
                background: 'var(--bg-main)',
                border: '1px solid var(--border-color)',
                borderRadius: '16px',
                padding: '20px'
              }}>
                <h4 style={{ margin: '0 0 10px 0', fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)' }}>
                  Scoring Rubric & Interpretation
                </h4>
                <p style={{ margin: '0 0 12px 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Total Possible Score: 30 points (6 criteria × 5 points each)
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '10px', fontSize: '0.85rem' }}>
                  <div style={{ color: '#10B981' }}>• 26–30: Outstanding – Strong candidate</div>
                  <div style={{ color: '#3B82F6' }}>• 21–25: Good – Suitable with minor improvements</div>
                  <div style={{ color: '#F59E0B' }}>• 16–20: Fair – Needs development</div>
                  <div style={{ color: '#EF4444' }}>• 11–15: Poor – Significant gaps</div>
                  <div style={{ color: '#9CA3AF' }}>• ≤10: Very Poor – Not recommended</div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div style={{
              padding: '18px 28px',
              borderTop: '1px solid var(--border-color)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'var(--bg-tertiary)',
              borderBottomLeftRadius: '20px',
              borderBottomRightRadius: '20px'
            }}>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                All criteria are auto-tallied into the total score.
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button 
                  type="button"
                  className="btn btn-outline"
                  onClick={closeModal}
                  style={{ padding: '10px 20px' }}
                >
                  Cancel
                </button>
                <button 
                  type="button"
                  className="btn btn-primary"
                  onClick={handleSave}
                  disabled={saving}
                  style={{
                    padding: '10px 24px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    background: 'linear-gradient(135deg, #10B981, #059669)',
                    border: 'none',
                    fontWeight: 600
                  }}
                >
                  <Save size={18} /> {saving ? 'Saving...' : 'Save Evaluation'}
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
