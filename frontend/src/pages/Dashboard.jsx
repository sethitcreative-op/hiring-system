import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Keyboard, CheckSquare, Brain, Activity, Code, Briefcase, CheckCircle2, Clock, Send, ArrowRight } from 'lucide-react';
import { getApplicantSession } from '../utils/auth';

export default function Dashboard() {
  const navigate = useNavigate();
  const session = getApplicantSession();
  const applicantId = session?.id;
  const applicantName = session?.name || 'Applicant';

  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Position classification logic
  const position = (results?.applied_position || session?.position || 'Agent').trim();
  const isWebDeveloper = position.toLowerCase().includes('web') || position.toLowerCase().includes('developer');
  const isAgent = !isWebDeveloper;

  useEffect(() => {
    if (!session || !applicantId) {
      navigate('/register', { replace: true });
      return;
    }

    const fetchResults = async () => {
      try {
        const response = await fetch(`/backend/api/tests/get_test_status.php?applicant_id=${applicantId}`);
        if (!response.ok) throw new Error('Failed to fetch test results');
        const data = await response.json();
        setResults(data);
        if (data.applied_position) {
          localStorage.setItem('applicant_position', data.applied_position);
        }
        if (data.status === 'Submitted') {
          setSubmitSuccess(true);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [applicantId, navigate]);

  const totalRequired = isWebDeveloper ? 1 : 3;
  const completedCount = isWebDeveloper
    ? (results?.coding?.completed ? 1 : 0)
    : [results?.typing?.completed, results?.bpo?.completed, results?.personality?.completed].filter(Boolean).length;

  const allTestsCompleted = completedCount === totalRequired;
  const progressPct = Math.round((completedCount / totalRequired) * 100);

  const handleSubmitApplication = async () => {
    setSubmitting(true);
    setSubmitError('');
    try {
      const response = await fetch('/backend/api/public/submit_application.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicant_id: applicantId })
      });
      const data = await response.json();
      
      if (response.ok) {
        setSubmitSuccess(true);
      } else {
        setSubmitError(data.message || 'Error submitting application.');
      }
    } catch (_err) {
      setSubmitError('Failed to connect to server.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container flex items-center justify-center" style={{ minHeight: '60vh' }}>
        <div className="spinner" style={{ width: '38px', height: '38px', border: '3px solid var(--border-color)', borderTopColor: 'var(--accent-blue)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        <p style={{ marginLeft: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>Loading candidate workspace...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-shell">
        <div className="glass-panel" style={{ borderColor: 'var(--danger-color)', padding: '2rem', textAlign: 'center' }}>
          <h2 style={{ color: 'var(--danger-color)', marginBottom: '0.75rem' }}>Error Loading Dashboard</h2>
          <p className="text-muted">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell animate-fade-in">
      {/* Candidate Header & Progress Banner */}
      <div className="glass-panel" style={{
        padding: '28px 32px',
        borderRadius: '22px',
        marginBottom: '28px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px', flexWrap: 'wrap' }}>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 12px',
                borderRadius: '999px',
                fontSize: '0.76rem',
                fontWeight: 700,
                background: isWebDeveloper ? 'rgba(14, 165, 233, 0.14)' : 'rgba(37, 99, 235, 0.12)',
                border: `1px solid ${isWebDeveloper ? 'rgba(14, 165, 233, 0.3)' : 'rgba(37, 99, 235, 0.28)'}`,
                color: isWebDeveloper ? 'var(--accent-sky)' : 'var(--accent-blue)'
              }}>
                <Briefcase size={13} /> {position} Track
              </span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                Candidate ID: #{applicantId}
              </span>
            </div>

            <h1 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.35rem)', marginBottom: '6px', color: 'var(--text-main)' }}>
              Welcome back, <span className="text-gradient">{applicantName}</span>
            </h1>
            <p className="text-muted" style={{ margin: 0, fontSize: '0.95rem' }}>
              Complete all required assessment modules below to submit your application for HR review.
            </p>
          </div>

          {/* Right Status Badge */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: '6px',
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-color)',
            padding: '14px 18px',
            borderRadius: '14px',
            minWidth: '210px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '12px' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Progress
              </span>
              <span style={{
                fontSize: '0.78rem',
                fontWeight: 700,
                color: submitSuccess ? 'var(--accent-green)' : allTestsCompleted ? 'var(--accent-blue)' : 'var(--accent-amber)'
              }}>
                {submitSuccess ? '✓ Application Submitted' : `${completedCount} of ${totalRequired} Completed`}
              </span>
            </div>
            <div style={{ width: '100%', height: '6px', background: 'var(--bg-tertiary)', borderRadius: '99px', overflow: 'hidden', marginTop: '4px' }}>
              <div style={{
                width: `${progressPct}%`,
                height: '100%',
                background: allTestsCompleted
                  ? 'linear-gradient(90deg, #10B981, #34D399)'
                  : 'linear-gradient(90deg, #2563EB, #38BDF8)',
                borderRadius: '99px',
                transition: 'width 0.4s ease'
              }} />
            </div>
          </div>
        </div>
      </div>

      {/* Assessment Modules Grid */}
      <div className="dashboard-results-grid" style={{
        display: 'grid',
        gridTemplateColumns: isWebDeveloper ? 'minmax(0, 680px)' : 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '22px'
      }}>
        {/* AGENT: Show the 3 assessments (Typing, BPO, Personality) */}
        {isAgent && (
          <>
            <ResultCard 
              stepNumber="Module 01"
              title="Typing Speed Assessment" 
              description="3-minute timed touch-typing evaluation measuring WPM and keystroke accuracy."
              icon={<Keyboard size={22} color="#2563EB" />}
              accentColor="#2563EB"
              completed={results?.typing?.completed}
              score={results?.typing?.wpm_score}
              scoreSuffix=" WPM"
              scoreLabel="Recorded Speed"
              metrics={results?.typing?.completed ? [
                { label: "Accuracy", value: results.typing.accuracy != null ? `${results.typing.accuracy}%` : '-' },
                { label: "Errors", value: results.typing.errors ?? '-' }
              ] : [
                { label: "Duration", value: "3 Minutes" },
                { label: "Format", value: "Live Typing" }
              ]}
              actionRoute="/typing"
              actionText="Start Typing Test"
            />

            <ResultCard 
              stepNumber="Module 02"
              title="BPO Knowledge Test" 
              description="30-question multiple-choice evaluation covering customer service and BPO operations."
              icon={<CheckSquare size={22} color="#0EA5E9" />}
              accentColor="#0EA5E9"
              completed={results?.bpo?.completed}
              score={results?.bpo?.score_percentage}
              scoreSuffix="%"
              scoreLabel="Final Score"
              metrics={results?.bpo?.completed ? [
                { label: "Correct Answers", value: results.bpo.correct_answers ?? '-' },
                { label: "Total Questions", value: results.bpo.total_questions ?? '-' }
              ] : [
                { label: "Duration", value: "12 Minutes" },
                { label: "Questions", value: "30 Items" }
              ]}
              actionRoute="/bpo"
              actionText="Start BPO Test"
            />

            <ResultCard 
              stepNumber="Module 03"
              title="Personality Assessment" 
              description="20-item workplace behavioral profile evaluating resilience, teamwork, and focus."
              icon={<Brain size={22} color="#10B981" />}
              accentColor="#10B981"
              completed={results?.personality?.completed}
              isPersonality={true}
              personalityData={results?.personality}
              metrics={[
                { label: "Duration", value: "5 Minutes" },
                { label: "Questions", value: "20 Statements" }
              ]}
              actionRoute="/personality"
              actionText="Start Personality Test"
            />
          </>
        )}

        {/* WEB DEVELOPER: Show the Practical Assessment */}
        {isWebDeveloper && (
          <ResultCard 
            stepNumber="Technical Module"
            title="Web Developer Practical Assessment" 
            description="45-minute full-stack code auditing & bug-fixing challenge (PHP PDO, JavaScript Fetch API, and Tailwind CSS)."
            icon={<Code size={22} color="#0EA5E9" />}
            accentColor="#0EA5E9"
            completed={results?.coding?.completed}
            score={results?.coding?.completed 
              ? `${Math.floor((results.coding.time_spent_seconds || 0) / 60)}m ${(results.coding.time_spent_seconds || 0) % 60}s`
              : null}
            scoreSuffix=""
            scoreLabel="Time Elapsed"
            metrics={results?.coding?.completed ? [
              { label: "Time Limit", value: "45 Mins" },
              { label: "Tasks", value: "3 Bug Fixes" },
              { label: "Status", value: "✓ Completed" }
            ] : [
              { label: "Time Limit", value: "45 Minutes" },
              { label: "Tasks", value: "3 Audited Bugs" },
              { label: "Stack", value: "PHP / JS / Tailwind" }
            ]}
            actionRoute="/coding"
            actionText="Launch Practical Assessment"
            viewRoute="/coding"
            viewText="View Assessment Summary"
          />
        )}
      </div>

      {/* Final Submission Banner */}
      {allTestsCompleted && !submitSuccess && (
        <div className="glass-panel animate-fade-in-up" style={{
          marginTop: '32px',
          padding: '32px',
          borderRadius: '22px',
          border: '1px solid rgba(37, 99, 235, 0.35)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '20px'
        }}>
          <div style={{ maxWidth: '640px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--accent-green)', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
              <CheckCircle2 size={16} /> All Required Modules Completed
            </div>
            <h3 style={{ marginBottom: '6px', color: 'var(--text-main)' }}>Ready to Submit Your Application</h3>
            <p className="text-muted" style={{ margin: 0, fontSize: '0.94rem' }}>
              You have completed all required assessments for the <strong>{position}</strong> track. Submit your final application package to notify our recruitment team.
            </p>
            {submitError && <div style={{ color: 'var(--danger-color)', marginTop: '10px', fontSize: '0.9rem', fontWeight: 600 }}>{submitError}</div>}
          </div>

          <button 
            onClick={handleSubmitApplication} 
            disabled={submitting}
            className="btn btn-primary" 
            style={{ padding: '14px 28px', fontSize: '1rem', borderRadius: '12px' }}
          >
            <Send size={17} />
            <span>{submitting ? 'Submitting Application...' : 'Submit Final Application'}</span>
          </button>
        </div>
      )}

      {submitSuccess && (
        <div className="glass-panel animate-fade-in-up" style={{
          marginTop: '32px',
          textAlign: 'center',
          background: 'rgba(16, 185, 129, 0.08)',
          padding: '32px',
          borderRadius: '22px',
          border: '1px solid rgba(16, 185, 129, 0.35)'
        }}>
          <div style={{
            width: '52px',
            height: '52px',
            borderRadius: '50%',
            background: 'rgba(16, 185, 129, 0.16)',
            color: 'var(--accent-green)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 14px'
          }}>
            <CheckCircle2 size={28} />
          </div>
          <h3 style={{ color: 'var(--accent-green)', marginBottom: '8px' }}>Application Successfully Submitted</h3>
          <p style={{ color: 'var(--text-muted)', maxWidth: '560px', margin: '0 auto', fontSize: '0.95rem' }}>
            Your assessment scores and candidate profile have been transmitted to our recruitment team. We will contact you shortly regarding your interview schedule.
          </p>
        </div>
      )}
    </div>
  );
}

function ResultCard({
  stepNumber,
  title,
  description,
  icon,
  accentColor = '#2563EB',
  completed,
  score,
  scoreSuffix,
  scoreLabel,
  metrics = [],
  actionRoute,
  actionText,
  viewRoute,
  viewText,
  isPersonality,
  personalityData
}) {
  const navigate = useNavigate();
  
  return (
    <div
      className="glass-panel hover-effect"
      style={{
        borderRadius: '20px',
        padding: '26px',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        borderTop: `3px solid ${completed ? '#10B981' : accentColor}`
      }}
    >
      {/* Top Row: Icon + Status Pill */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ 
            background: `${accentColor}15`, 
            border: `1px solid ${accentColor}30`,
            width: '44px',
            height: '44px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            {icon}
          </div>
          <div>
            {stepNumber && (
              <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', display: 'block' }}>
                {stepNumber}
              </span>
            )}
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>{title}</h3>
          </div>
        </div>

        <span style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '5px',
          padding: '4px 10px',
          borderRadius: '999px',
          fontSize: '0.74rem',
          fontWeight: 700,
          background: completed ? 'rgba(16, 185, 129, 0.12)' : 'var(--bg-tertiary)',
          color: completed ? 'var(--accent-green)' : 'var(--text-muted)',
          border: `1px solid ${completed ? 'rgba(16, 185, 129, 0.3)' : 'var(--border-color)'}`,
          flexShrink: 0
        }}>
          {completed ? <CheckCircle2 size={13} /> : <Clock size={13} />}
          <span>{completed ? 'Completed' : 'Pending'}</span>
        </span>
      </div>

      {description && !completed && (
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '20px' }}>
          {description}
        </p>
      )}

      {completed ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {isPersonality ? (
            <div style={{ marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '4px' }}>
              {[
                { label: 'Resilience & Stress Tolerance', val: personalityData?.stress || 0, color: '#10B981' },
                { label: 'Teamwork & Collaboration', val: personalityData?.teamwork || 0, color: '#F59E0B' },
                { label: 'Detail Orientation', val: personalityData?.detail || 0, color: '#0EA5E9' }
              ].map((trait) => (
                <div key={trait.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px', fontSize: '0.86rem' }}>
                    <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{trait.label}</span>
                    <span style={{ fontWeight: 700, color: trait.color }}>{trait.val}%</span>
                  </div>
                  <div style={{ width: '100%', height: '6px', background: 'var(--bg-tertiary)', borderRadius: '99px', overflow: 'hidden' }}>
                    <div style={{ width: `${trait.val}%`, height: '100%', background: trait.color, borderRadius: '99px' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ marginBottom: '20px', marginTop: '4px' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: '4px' }}>
                {scoreLabel || "Score"}
              </div>
              <div style={{ fontSize: typeof score === 'string' && score.includes('m') ? '2.2rem' : '2.8rem', fontWeight: 800, color: 'var(--text-main)', lineHeight: 1.1, fontFamily: 'var(--font-heading)' }}>
                {score}<span style={{ fontSize: '1.15rem', color: 'var(--text-muted)', fontWeight: 600 }}>{scoreSuffix}</span>
              </div>
            </div>
          )}
          
          <div style={{ 
            background: 'var(--bg-tertiary)', 
            border: '1px solid var(--border-color)',
            borderRadius: '12px', 
            padding: '12px 16px',
            marginTop: 'auto',
            marginBottom: viewRoute ? '14px' : 0
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
              {isPersonality ? (
                <div style={{ textAlign: 'center', flex: 1 }}>
                  <div className="text-muted" style={{ fontSize: '0.76rem', fontWeight: 600, textTransform: 'uppercase' }}>Assessment Status</div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--accent-green)', marginTop: '2px' }}>✓ Profile Verified</div>
                </div>
              ) : (
                metrics.map((m, i) => (
                  <div key={i} style={{ textAlign: 'center', flex: 1 }}>
                    <div className="text-muted" style={{ fontSize: '0.76rem', fontWeight: 600, textTransform: 'uppercase' }}>{m.label}</div>
                    <div style={{ fontWeight: 700, fontSize: '0.98rem', color: 'var(--text-main)', marginTop: '2px' }}>{m.value}</div>
                  </div>
                ))
              )}
            </div>
          </div>

          {viewRoute && (
            <button
              onClick={() => navigate(viewRoute)}
              className="btn btn-outline"
              style={{
                width: '100%',
                padding: '10px',
                fontSize: '0.86rem',
                borderRadius: '10px',
                color: 'var(--accent-blue)'
              }}
            >
              <span>{viewText || "View Assessment"}</span>
              <ArrowRight size={15} />
            </button>
          )}
        </div>
      ) : (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
          {metrics.length > 0 && (
            <div style={{
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border-color)',
              borderRadius: '12px',
              padding: '12px 16px',
              marginBottom: '16px',
              display: 'flex',
              justifyContent: 'space-between',
              gap: '12px'
            }}>
              {metrics.map((m, i) => (
                <div key={i} style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>{m.label}</div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-main)', fontWeight: 700, marginTop: '2px' }}>{m.value}</div>
                </div>
              ))}
            </div>
          )}

          <button 
            className="btn btn-primary" 
            onClick={() => navigate(actionRoute)}
            style={{ width: '100%', padding: '13px 20px', borderRadius: '12px' }}
          >
            <span>{actionText}</span>
            <ArrowRight size={17} />
          </button>
        </div>
      )}
    </div>
  );
}
