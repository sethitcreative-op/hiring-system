import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Clock, CheckCircle2, AlertTriangle, Check, Copy, 
  Terminal, Database, ArrowLeft, ArrowRight, Code, CheckSquare, Lock
} from 'lucide-react';
import { getApplicantSession } from '../../utils/auth';
import { PRACTICAL_ASSESSMENT_INFO } from './codingChallengesData';

const TOTAL_TIME_SECONDS = 45 * 60; // 45 minutes     

export default function CodingTest() {
  const navigate = useNavigate();
  const session = getApplicantSession();
  const applicantId = session?.id;
  const applicantName = session?.name || 'Applicant';

  // Core Flow States
  const [isLoading, setIsLoading] = useState(true);
  const [hasCheckedTerms, setHasCheckedTerms] = useState(false);
  const [isTestStarted, setIsTestStarted] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState({});

  // Timer States
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME_SECONDS);
  const [timeSpent, setTimeSpent] = useState(0);

  // Candidate Interaction
  const [checklist, setChecklist] = useState({
    check_reload: false,
    check_prepend: false,
    check_sqli: false,
    check_responsive: false
  });
  const [candidateNotes, setCandidateNotes] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [lockedNotice, setLockedNotice] = useState(false);

  const timerStorageKey = `webdev_assessment_timer_${applicantId}`;
  const checklistStorageKey = `webdev_assessment_checklist_${applicantId}`;

  // Keep refs for smooth background heartbeats without re-triggering intervals
  const timeSpentRef = useRef(timeSpent);
  const checklistRef = useRef(checklist);
  const candidateNotesRef = useRef(candidateNotes);

  useEffect(() => {
    timeSpentRef.current = timeSpent;
  }, [timeSpent]);

  useEffect(() => {
    checklistRef.current = checklist;
  }, [checklist]);

  useEffect(() => {
    candidateNotesRef.current = candidateNotes;
  }, [candidateNotes]);

  // Fetch initial test status & active session from backend (Runs ONCE on mount)
  useEffect(() => {
    if (!applicantId) {
      navigate('/register', { replace: true });
      return;
    }

    let isMounted = true;

    const checkStatus = async () => {
      try {
        // 1. Check if test already submitted in database
        const res = await fetch(`/backend/api/tests/get_test_status.php?applicant_id=${applicantId}`);
        const data = await res.json();
        
        if (!isMounted) return;

        if (data.coding && data.coding.completed) {
          setIsFinished(true);
          setIsTestStarted(true);
          const finalSpent = data.coding.time_spent_seconds || 0;
          setTimeSpent(finalSpent);
          setTimeLeft(Math.max(0, TOTAL_TIME_SECONDS - finalSpent));
          setIsLoading(false);
          return;
        }

        // 2. Query real-time tracking session from backend
        try {
          const trackRes = await fetch(`/backend/api/tests/track_coding_session.php?action=get_status&applicant_id=${applicantId}`);
          const trackData = await trackRes.json();

          if (!isMounted) return;

          // Only resume if an active assessment is currently in_progress
          if (trackData && trackData.has_session && trackData.status === 'in_progress') {
            const serverElapsed = Math.max(0, parseInt(trackData.time_spent_seconds, 10) || 0);
            
            // Re-sync client timer start time based on elapsed seconds
            const localStartTime = Date.now() - (serverElapsed * 1000);
            localStorage.setItem(timerStorageKey, JSON.stringify({
              startTime: localStartTime,
              totalSeconds: TOTAL_TIME_SECONDS
            }));

            setTimeSpent(serverElapsed);
            setTimeLeft(Math.max(0, TOTAL_TIME_SECONDS - serverElapsed));
            setIsTestStarted(true);

            if (trackData.checklist) {
              setChecklist(trackData.checklist);
            }
            if (trackData.candidate_notes) {
              setCandidateNotes(trackData.candidate_notes);
            }

            setIsLoading(false);
            return;
          }
        } catch (_trackErr) {
          console.warn('Real-time session query error, checking local state:', _trackErr);
        }

        if (!isMounted) return;

        // 3. Fallback: If localStorage has an active timer in progress
        const savedSession = localStorage.getItem(timerStorageKey);
        if (savedSession) {
          try {
            const parsed = JSON.parse(savedSession);
            if (parsed.startTime) {
              const elapsed = Math.floor((Date.now() - parsed.startTime) / 1000);
              // Valid only if within reasonable timeframe (< 24 hours)
              if (elapsed >= 0 && elapsed < 86400) {
                const remaining = Math.max(0, TOTAL_TIME_SECONDS - elapsed);
                setTimeLeft(remaining);
                setTimeSpent(elapsed);
                setIsTestStarted(true);
              } else {
                localStorage.removeItem(timerStorageKey);
              }
            }
          } catch (_err) {
            console.error('Error reading saved timer', _err);
          }
        }

        // Restore checklist state if any
        const savedChecklist = localStorage.getItem(checklistStorageKey);
        if (savedChecklist) {
          try {
            setChecklist(JSON.parse(savedChecklist));
          } catch (_err) {}
        }
      } catch (err) {
        console.error('Failed to fetch coding test status', err);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    checkStatus();

    return () => {
      isMounted = false;
    };
  }, [applicantId, navigate, timerStorageKey, checklistStorageKey]);

  // Prevent accidental unload during active test & send quick sync
  useEffect(() => {
    if (isTestStarted && !isFinished) {
      window.isTestActive = true;
      const handleBeforeUnload = (e) => {
        try {
          const payload = JSON.stringify({
            action: 'heartbeat',
            applicant_id: applicantId,
            time_spent_seconds: timeSpentRef.current,
            checklist: checklistRef.current,
            candidate_notes: candidateNotesRef.current
          });
          navigator.sendBeacon('/backend/api/tests/track_coding_session.php', payload);
        } catch (_e) {}

        e.preventDefault();
        e.returnValue = 'Assessment is in progress. Are you sure you want to leave?';
      };
      window.addEventListener('beforeunload', handleBeforeUnload);
      return () => {
        window.isTestActive = false;
        window.removeEventListener('beforeunload', handleBeforeUnload);
      };
    } else {
      window.isTestActive = false;
    }
  }, [isTestStarted, isFinished, applicantId]);

  // Active Timer Tick: Smooth 1-second countdown fixed to 45 minutes
  useEffect(() => {
    let interval = null;
    if (isTestStarted && !isFinished) {
      interval = setInterval(() => {
        const savedSession = localStorage.getItem(timerStorageKey);
        if (savedSession) {
          try {
            const parsed = JSON.parse(savedSession);
            if (parsed.startTime) {
              const elapsed = Math.floor((Date.now() - parsed.startTime) / 1000);
              const remaining = Math.max(0, TOTAL_TIME_SECONDS - elapsed);
              setTimeSpent(elapsed);
              setTimeLeft(remaining);
              return;
            }
          } catch (_err) {}
        }
        // Fallback tick
        setTimeSpent(prev => prev + 1);
        setTimeLeft(prev => Math.max(0, prev - 1));
      }, 1000);
    }
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isTestStarted, isFinished, timerStorageKey]);

  // Periodic Heartbeat Sync: sends live progress to backend so Admins can track real time
  useEffect(() => {
    if (!isTestStarted || isFinished || !applicantId) return;

    const sendHeartbeat = async () => {
      try {
        await fetch('/backend/api/tests/track_coding_session.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'heartbeat',
            applicant_id: applicantId,
            time_spent_seconds: timeSpentRef.current,
            checklist: checklistRef.current,
            candidate_notes: candidateNotesRef.current
          })
        });
      } catch (_err) {}
    };

    // Initial heartbeat
    sendHeartbeat();

    // Regular heartbeat every 8 seconds
    const interval = setInterval(sendHeartbeat, 8000);
    return () => clearInterval(interval);
  }, [isTestStarted, isFinished, applicantId]);

  // Handle Start Test: starts local and notifies backend session
  const handleStartTest = async () => {
    const startTime = Date.now();
    localStorage.setItem(timerStorageKey, JSON.stringify({ startTime, totalSeconds: TOTAL_TIME_SECONDS }));
    setIsTestStarted(true);
    setTimeLeft(TOTAL_TIME_SECONDS);
    setTimeSpent(0);

    // Notify backend session
    try {
      await fetch('/backend/api/tests/track_coding_session.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'start',
          applicant_id: applicantId
        })
      });
    } catch (_err) {
      console.warn('Backend start session notice deferred:', _err);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Toggle checklist item: PREVENT CHECKING IF TIMER RAN OUT
  const handleChecklistToggle = (key) => {
    if (isFinished) return;

    const isExpired = timeLeft <= 0 || timeSpent >= TOTAL_TIME_SECONDS;
    if (isExpired) {
      setLockedNotice(true);
      setTimeout(() => setLockedNotice(false), 4000);
      return;
    }

    setChecklist(prev => {
      const updated = { ...prev, [key]: !prev[key] };
      localStorage.setItem(checklistStorageKey, JSON.stringify(updated));

      // Quick sync to backend
      fetch('/backend/api/tests/track_coding_session.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'sync',
          applicant_id: applicantId,
          time_spent_seconds: timeSpentRef.current,
          checklist: updated,
          candidate_notes: candidateNotesRef.current
        })
      }).catch(() => {});

      return updated;
    });
  };

  // Copy helper
  const handleCopyText = (key, text) => {
    navigator.clipboard.writeText(text);
    setCopyFeedback(prev => ({ ...prev, [key]: true }));
    setTimeout(() => {
      setCopyFeedback(prev => ({ ...prev, [key]: false }));
    }, 2000);
  };

  // Format MM:SS
  const formatTime = (seconds) => {
    const safeSec = Math.max(0, Math.floor(seconds));
    const mins = Math.floor(safeSec / 60);
    const secs = safeSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Format Elapsed text
  const formatElapsedText = (seconds) => {
    const safeSec = Math.max(0, Math.floor(seconds));
    const mins = Math.floor(safeSec / 60);
    const secs = safeSec % 60;
    return `${mins} min${mins !== 1 ? 's' : ''} ${secs} sec${secs !== 1 ? 's' : ''}`;
  };

  // Submit assessment
  const handleFinalSubmit = async () => {
    setIsSubmitting(true);
    setSubmitError('');

    try {
      const isExceeded = timeSpent >= TOTAL_TIME_SECONDS || timeLeft <= 0;
      const payload = {
        applicant_id: applicantId,
        overall_score: 100,
        html_score: 100,
        php_score: 100,
        java_score: 100,
        total_tests_passed: 3,
        total_tests: 3,
        time_spent_seconds: timeSpent,
        is_time_exceeded: isExceeded,
        submitted_code: {
          assessment_type: "practical_bug_fix",
          candidate_notes: candidateNotes.trim(),
          checklist: checklist,
          time_spent_seconds: timeSpent,
          is_time_exceeded: isExceeded,
          completed_at: new Date().toISOString()
        }
      };

      const res = await fetch('/backend/api/tests/submit_coding.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Server error while submitting assessment.');
      }

      // Cleanup local timer
      localStorage.removeItem(timerStorageKey);
      localStorage.removeItem(checklistStorageKey);

      setShowConfirmModal(false);
      setIsFinished(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error(err);
      setSubmitError(err.message || 'Failed to submit assessment. Please retry.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Progress metrics & timer states
  const isTimeUp = (timeLeft <= 0 || timeSpent >= TOTAL_TIME_SECONDS) && isTestStarted && !isFinished;
  const isTimeCritical = timeLeft <= 300 && timeLeft > 0 && !isTimeUp; // Under 5 minutes
  const isTimeWarning = timeLeft <= 900 && timeLeft > 300 && !isTimeUp; // Under 15 minutes
  const progressPercent = Math.min(100, (timeSpent / TOTAL_TIME_SECONDS) * 100);
  const overtimeSeconds = Math.max(0, timeSpent - TOTAL_TIME_SECONDS);

  if (isLoading) {
    return (
      <div className="assessment-container flex items-center justify-center" style={{ minHeight: '60vh' }}>
        <div className="spinner" style={{ width: '40px', height: '40px', border: '4px solid var(--border-color)', borderTopColor: 'var(--accent-blue)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        <p style={{ marginLeft: '1rem', color: 'var(--text-muted)' }}>Loading assessment environment...</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // ── PRE-TEST SCREEN: If test hasn't started and isn't finished ──
  if (!isTestStarted && !isFinished) {
    return (
      <div className="assessment-container">
        <div className="glass-panel p-lg animate-fade-in">
          <div className="flex items-center gap-md mb-xl">
            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(56, 189, 248, 0.12)', border: '1px solid rgba(56, 189, 248, 0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0284c7' }}>
              <Code size={24} />
            </div>
            <div>
              <h3 className="text-gradient" style={{ margin: 0 }}>Web Developer Practical Assessment</h3>
              <p className="text-muted" style={{ margin: 0, fontSize: '0.88rem' }}>Module 2 · Full-Stack Debugging & Security Audit (45 Minutes)</p>
            </div>
          </div>
          <div className="mb-lg" style={{ lineHeight: '1.6' }}>
            <p className="mb-sm text-muted">
              The purpose of this assessment is to evaluate your practical web development, code auditing, and debugging skills on a working full-stack application (PHP PDO, MySQL, JavaScript Fetch API, and Tailwind CSS).
            </p>
            <p className="mb-md text-muted">
              In this challenge, you are provided with a working <strong>Lead Contact Directory</strong> application that contains <strong>3 audited bugs</strong>. You will be given <strong>45 minutes</strong> to identify, troubleshoot, and fix these issues in your local development environment.
            </p>
            
            <h4 className="mb-xs" style={{ color: 'var(--text-main)' }}>Instructions & Guidelines:</h4>
            <ul style={{ listStyleType: 'disc', paddingLeft: '20px', marginBottom: '24px' }} className="flex flex-col gap-sm text-muted">
              <li>You will be given exactly <strong>45 minutes</strong> to resolve the 3 audited issues.</li>
              <li>The 45-minute countdown timer will <strong>automatically start</strong> as soon as you click <strong>"I Agree & Start Assessment"</strong>.</li>
              <li><strong>Bug details and tasks are hidden</strong> until you start the assessment to ensure an accurate, timed test.</li>
              <li>Once started, you will have access to the detailed bug specifications, project files, local server setup guide (XAMPP / PHP CLI), and the self-verification checklist.</li>
              <li>Ensure your local development environment (PHP, MySQL / phpMyAdmin) is running and ready before proceeding.</li>
            </ul>

            <h4 className="mb-xs" style={{ color: 'var(--text-main)' }}>Assessment Terms:</h4>
            <ul style={{ listStyleType: 'disc', paddingLeft: '20px', marginBottom: '28px' }} className="flex flex-col gap-sm text-muted">
              <li>You will complete this assessment independently, without unauthorized assistance or collaboration.</li>
              <li>You will not share, copy, or distribute the assessment materials or codebase solutions.</li>
              <li>You understand that the timer cannot be paused once started.</li>
              <li>You understand that your score, elapsed time, and checklist submissions will be recorded as part of your application process.</li>
            </ul>

            <div className="p-md" style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', borderRadius: '12px' }}>
              <label className="flex items-start gap-sm" style={{ cursor: 'pointer' }}>
                <input 
                  type="checkbox" 
                  checked={hasCheckedTerms} 
                  onChange={(e) => setHasCheckedTerms(e.target.checked)} 
                  style={{ marginTop: '4px', transform: 'scale(1.2)', accentColor: 'var(--accent-blue)' }}
                />
                <span style={{ fontSize: '0.95rem', color: 'var(--text-main)' }}>
                  <strong>I agree to the assessment terms.</strong> I confirm that I will complete this test independently, my local environment is prepared, and I understand that the 45-minute timer starts immediately.
                </span>
              </label>
            </div>
          </div>
          <div className="flex justify-between items-center" style={{ flexWrap: 'wrap', gap: '12px' }}>
            <button 
              className="btn btn-outline flex items-center gap-sm"
              onClick={() => navigate('/dashboard')}
              style={{ padding: '14px 24px' }}
            >
              <ArrowLeft size={16} /> Back to Dashboard
            </button>
            <button 
              className={`btn flex items-center gap-sm ${hasCheckedTerms ? 'btn-primary' : 'btn-outline'}`} 
              onClick={handleStartTest}
              disabled={!hasCheckedTerms}
              style={{ opacity: hasCheckedTerms ? 1 : 0.5, padding: '14px 28px' }}
            >
              I Agree & Start Assessment <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: 'calc(100vh - 68px)', background: 'var(--bg-main)', color: 'var(--text-main)', paddingBottom: '5rem' }}>
      
      {/* ── Sub-Header Status Bar ── */}
      <div style={{
        background: 'var(--bg-secondary)',
        borderBottom: '1px solid var(--border-color)',
        boxShadow: 'var(--shadow-sm)'
      }}>
        <div style={{
          maxWidth: '1440px',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 24px',
          gap: '16px',
          flexWrap: 'wrap'
        }}>
          {/* Left: Candidate info & back */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button
              onClick={() => {
                if (isTestStarted && !isFinished) {
                  if (window.confirm('Assessment timer is running! Returning to dashboard will NOT pause your 45-minute limit. Are you sure you want to navigate back?')) {
                    navigate('/dashboard');
                  }
                } else {
                  navigate('/dashboard');
                }
              }}
              className="btn btn-outline"
              style={{
                padding: '6px 12px',
                fontSize: '0.82rem',
                borderRadius: '8px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <ArrowLeft size={14} /> Dashboard
            </button>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-main)' }}>
                  Web Developer Practical Assessment
                </span>
                <span style={{
                  fontSize: '0.72rem',
                  padding: '2px 8px',
                  borderRadius: '12px',
                  background: 'rgba(56, 189, 248, 0.14)',
                  border: '1px solid rgba(56, 189, 248, 0.3)',
                  color: '#0284c7',
                  fontWeight: 700
                }}>
                  45 Mins Limit
                </span>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Candidate: <strong style={{ color: 'var(--text-secondary)' }}>{applicantName}</strong> (ID: #{applicantId})
              </div>
            </div>
          </div>

          {/* Right: Status or Stack badges */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            {isFinished ? (
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 16px',
                borderRadius: '20px',
                background: 'rgba(16, 185, 129, 0.12)',
                border: '1px solid rgba(16, 185, 129, 0.35)',
                color: '#10b981',
                fontSize: '0.85rem',
                fontWeight: 700
              }}>
                <CheckCircle2 size={16} /> Assessment Completed ({formatElapsedText(timeSpent)})
              </span>
            ) : (
              <>
                <span className="pill" style={{ background: 'rgba(59, 130, 246, 0.12)', color: 'var(--accent-blue)', border: '1px solid rgba(59, 130, 246, 0.25)', fontSize: '0.76rem' }}>
                  PHP (PDO / MySQL)
                </span>
                <span className="pill" style={{ background: 'rgba(245, 158, 11, 0.12)', color: '#d97706', border: '1px solid rgba(245, 158, 11, 0.25)', fontSize: '0.76rem' }}>
                  HTML5 & JS (Fetch API)
                </span>
                <span className="pill" style={{ background: 'rgba(6, 182, 212, 0.12)', color: '#0891b2', border: '1px solid rgba(6, 182, 212, 0.25)', fontSize: '0.76rem' }}>
                  Tailwind CSS
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── Main View Container ── */}
      <div style={{ maxWidth: isFinished ? '920px' : '1440px', margin: '2rem auto 0 auto', padding: '0 24px' }}>

        {/* ── ALREADY COMPLETED STATE ── */}
        {isFinished ? (
          <div className="glass-panel" style={{
            border: '1px solid rgba(16, 185, 129, 0.35)',
            borderRadius: '24px',
            padding: '3rem 2.5rem',
            margin: '1.5rem auto 3rem auto',
            textAlign: 'center'
          }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'rgba(16, 185, 129, 0.15)',
              color: '#10b981',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.2rem auto'
            }}>
              <CheckCircle2 size={36} />
            </div>
            <h2 style={{ fontSize: '1.8rem', color: 'var(--text-main)', marginBottom: '0.5rem', fontWeight: 800 }}>
              Assessment Completed & Recorded!
            </h2>
            <p style={{ color: 'var(--text-muted)', maxWidth: '620px', margin: '0 auto 1.5rem auto', fontSize: '1rem', lineHeight: 1.6 }}>
              Thank you for completing the Web Developer Practical Assessment. Your elapsed time has been accurately logged in our hiring database.
            </p>

            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '24px',
              padding: '14px 24px',
              borderRadius: '16px',
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border-color)',
              marginBottom: '1.5rem',
              flexWrap: 'wrap',
              justifyContent: 'center'
            }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', fontWeight: 600 }}>Time Limit</span>
                <strong style={{ fontSize: '1.1rem', color: 'var(--text-main)' }}>45 Minutes</strong>
              </div>
              <div style={{ borderLeft: '1px solid var(--border-color)', paddingLeft: '24px' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', fontWeight: 600 }}>Your Time Elapsed</span>
                <strong style={{ fontSize: '1.1rem', color: '#10b981' }}>{formatElapsedText(timeSpent)}</strong>
              </div>
              <div style={{ borderLeft: '1px solid var(--border-color)', paddingLeft: '24px' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', fontWeight: 600 }}>Status</span>
                <strong style={{ fontSize: '1.1rem', color: 'var(--accent-blue)' }}>✓ Logged</strong>
              </div>
            </div>

            <div style={{
              background: 'rgba(59, 130, 246, 0.08)',
              border: '1px dashed rgba(59, 130, 246, 0.35)',
              borderRadius: '14px',
              padding: '16px 20px',
              maxWidth: '600px',
              margin: '0 auto 1.8rem auto',
              color: 'var(--text-main)',
              fontSize: '0.95rem',
              fontWeight: 600
            }}>
              🏁 Next Step: Please let the interviewer know when you are finished!
            </div>

            <button
              onClick={() => navigate('/dashboard')}
              className="btn btn-primary"
              style={{
                padding: '14px 36px',
                fontSize: '1rem',
                borderRadius: '12px',
                fontWeight: 700
              }}
            >
              Return to Applicant Dashboard
            </button>
          </div>
        ) : (
          <>
            {/* ── TIME'S UP ALERT ── */}
            {isTimeUp && (
              <div style={{
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.45)',
                borderRadius: '16px',
                padding: '1.25rem 1.75rem',
                marginBottom: '1.75rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '16px',
                flexWrap: 'wrap'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <AlertTriangle size={28} color="#EF4444" />
                  <div>
                    <h3 style={{ margin: 0, color: '#EF4444', fontSize: '1.1rem', fontWeight: 700 }}>
                      Time Limit Reached (45 Minutes)!
                    </h3>
                    <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                      The 45-minute limit for this practical challenge has expired. Please finalize and submit your assessment on the right panel.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowConfirmModal(true)}
                  className="btn btn-primary"
                  style={{
                    background: '#EF4444',
                    borderColor: '#DC2626',
                    padding: '10px 24px',
                    fontWeight: 700
                  }}
                >
                  Submit Assessment Now
                </button>
              </div>
            )}

            {/* ── 1x1 TWO-COLUMN SPLIT LAYOUT ── */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 540px), 1fr))',
              gap: '28px',
              alignItems: 'start'
            }}>

              {/* LEFT COLUMN: FULL INSTRUCTIONS & BUG SPECIFICATIONS */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

                {/* Welcome Overview Card */}
                <div style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '20px',
                  padding: '24px 28px',
                  boxShadow: 'var(--shadow-card)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                    <span style={{ fontSize: '1.4rem' }}>🎯</span>
                    <h2 style={{ fontSize: '1.35rem', margin: 0, color: 'var(--text-main)', fontWeight: 800 }}>
                      Welcome to your Technical Assessment!
                    </h2>
                  </div>

                  <div style={{
                    background: 'rgba(59, 130, 246, 0.08)',
                    borderLeft: '4px solid var(--accent-blue)',
                    padding: '16px 20px',
                    borderRadius: '0 12px 12px 0',
                    color: 'var(--text-secondary)',
                    fontSize: '0.95rem',
                    lineHeight: 1.6
                  }}>
                    In this challenge, you are provided with a working <strong style={{ color: 'var(--text-main)' }}>Lead Contact Directory</strong> application. 
                    However, our quality audit detected <strong style={{ color: 'var(--text-main)' }}>3 bugs</strong> in the application.
                    <br /><br />
                    Your task is to identify and fix these 3 issues:
                  </div>
                </div>

                {/* 3 Bug Cards */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                  
                  {/* BUG #1: Security Vulnerability (PHP) */}
                  <div style={{
                    background: 'var(--bg-card)',
                    border: '1px solid rgba(239, 68, 68, 0.35)',
                    borderRadius: '18px',
                    padding: '22px 24px',
                    boxShadow: 'var(--shadow-card)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '1.25rem' }}>🐛</span>
                        <h3 style={{ margin: 0, fontSize: '1.12rem', color: 'var(--text-main)', fontWeight: 700 }}>
                          Bug #1: Security Vulnerability (PHP)
                        </h3>
                      </div>
                      <span style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        padding: '3px 10px',
                        borderRadius: '8px',
                        background: 'rgba(239, 68, 68, 0.12)',
                        color: '#EF4444',
                        border: '1px solid rgba(239, 68, 68, 0.3)'
                      }}>
                        Critical Security
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr', gap: '8px 16px', fontSize: '0.92rem', lineHeight: 1.6 }}>
                      <div style={{ color: 'var(--text-muted)', fontWeight: 600 }}>File:</div>
                      <div>
                        <code style={{ background: 'var(--bg-code)', padding: '2px 8px', borderRadius: '6px', color: 'var(--accent-rose)', fontFamily: 'monospace', border: '1px solid var(--border-color)' }}>api.php</code>
                      </div>

                      <div style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Issue:</div>
                      <div style={{ color: 'var(--text-secondary)' }}>
                        The insert query in <code style={{ background: 'var(--bg-code)', padding: '1px 6px', borderRadius: '4px', color: 'var(--accent-warning)', border: '1px solid var(--border-color)' }}>action=add_lead</code> directly concatenates user input strings into the SQL query, leaving the system exposed to <strong>SQL Injection</strong>.
                      </div>

                      <div style={{ color: 'var(--accent-blue)', fontWeight: 700 }}>Your Task:</div>
                      <div style={{ color: 'var(--text-main)', fontWeight: 600 }}>
                        Refactor the query to use secure <strong>PDO Prepared Statements</strong> with parameter binding.
                      </div>
                    </div>
                  </div>

                  {/* BUG #2: Form Behavior & Submission (JavaScript) */}
                  <div style={{
                    background: 'var(--bg-card)',
                    border: '1px solid rgba(245, 158, 11, 0.35)',
                    borderRadius: '18px',
                    padding: '22px 24px',
                    boxShadow: 'var(--shadow-card)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '1.25rem' }}>🐛</span>
                        <h3 style={{ margin: 0, fontSize: '1.12rem', color: 'var(--text-main)', fontWeight: 700 }}>
                          Bug #2: Form Behavior & Submission (JavaScript)
                        </h3>
                      </div>
                      <span style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        padding: '3px 10px',
                        borderRadius: '8px',
                        background: 'rgba(245, 158, 11, 0.12)',
                        color: '#D97706',
                        border: '1px solid rgba(245, 158, 11, 0.3)'
                      }}>
                        Frontend Experience
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr', gap: '8px 16px', fontSize: '0.92rem', lineHeight: 1.6 }}>
                      <div style={{ color: 'var(--text-muted)', fontWeight: 600 }}>File:</div>
                      <div>
                        <code style={{ background: 'var(--bg-code)', padding: '2px 8px', borderRadius: '6px', color: 'var(--accent-rose)', fontFamily: 'monospace', border: '1px solid var(--border-color)' }}>index.html</code>
                      </div>

                      <div style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Issue:</div>
                      <div style={{ color: 'var(--text-secondary)' }}>
                        When clicking "Submit Lead", the entire browser page reloads instantly, disrupting the single-page application experience.
                      </div>

                      <div style={{ color: '#D97706', fontWeight: 700 }}>Your Task:</div>
                      <div style={{ color: 'var(--text-main)', fontWeight: 600 }}>
                        Prevent the default browser reload so the form submits smoothly via <code style={{ background: 'var(--bg-code)', padding: '1px 6px', borderRadius: '4px', color: 'var(--accent-blue)', border: '1px solid var(--border-color)' }}>fetch()</code> and updates the table dynamically.
                      </div>
                    </div>
                  </div>

                  {/* BUG #3: Responsive Layout Defect (Tailwind CSS) */}
                  <div style={{
                    background: 'var(--bg-card)',
                    border: '1px solid rgba(56, 189, 248, 0.35)',
                    borderRadius: '18px',
                    padding: '22px 24px',
                    boxShadow: 'var(--shadow-card)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '1.25rem' }}>🐛</span>
                        <h3 style={{ margin: 0, fontSize: '1.12rem', color: 'var(--text-main)', fontWeight: 700 }}>
                          Bug #3: Responsive Layout Defect (Tailwind CSS)
                        </h3>
                      </div>
                      <span style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        padding: '3px 10px',
                        borderRadius: '8px',
                        background: 'rgba(56, 189, 248, 0.12)',
                        color: '#0284C7',
                        border: '1px solid rgba(56, 189, 248, 0.3)'
                      }}>
                        Responsive Design
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr', gap: '8px 16px', fontSize: '0.92rem', lineHeight: 1.6 }}>
                      <div style={{ color: 'var(--text-muted)', fontWeight: 600 }}>File:</div>
                      <div>
                        <code style={{ background: 'var(--bg-code)', padding: '2px 8px', borderRadius: '6px', color: 'var(--accent-rose)', fontFamily: 'monospace', border: '1px solid var(--border-color)' }}>index.html</code>
                      </div>

                      <div style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Issue:</div>
                      <div style={{ color: 'var(--text-secondary)' }}>
                        On mobile screens or smaller laptops, the main card overflows horizontally off the screen.
                      </div>

                      <div style={{ color: 'var(--accent-blue)', fontWeight: 700 }}>Your Task:</div>
                      <div style={{ color: 'var(--text-main)', fontWeight: 600 }}>
                        Use responsive Tailwind CSS utilities (e.g. <code style={{ background: 'var(--bg-code)', padding: '1px 6px', borderRadius: '4px', color: 'var(--accent-indigo)', border: '1px solid var(--border-color)' }}>w-full</code>, <code style={{ background: 'var(--bg-code)', padding: '1px 6px', borderRadius: '4px', color: 'var(--accent-indigo)', border: '1px solid var(--border-color)' }}>max-w-*</code>, <code style={{ background: 'var(--bg-code)', padding: '1px 6px', borderRadius: '4px', color: 'var(--accent-indigo)', border: '1px solid var(--border-color)' }}>mx-auto</code>) so the layout is centered and responsive across mobile and desktop.
                      </div>
                    </div>
                  </div>

                </div>

                {/* How to Run Locally Card */}
                <div style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '20px',
                  padding: '24px',
                  boxShadow: 'var(--shadow-card)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
                    <span style={{ fontSize: '1.3rem' }}>🚀</span>
                    <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--text-main)', fontWeight: 800 }}>
                      How to Run the Project Locally
                    </h3>
                  </div>

                  {/* 1. Database Setup */}
                  <div style={{
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '14px',
                    padding: '16px',
                    marginBottom: '16px'
                  }}>
                    <h4 style={{ margin: '0 0 10px 0', fontSize: '0.98rem', color: 'var(--accent-blue)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Database size={16} /> 1. Database Setup
                    </h4>
                    <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                      <li>
                        Import <code style={{ background: 'var(--bg-code)', padding: '1px 6px', borderRadius: '4px', color: 'var(--accent-rose)', border: '1px solid var(--border-color)' }}>schema.sql</code> into your local MySQL / phpMyAdmin.
                      </li>
                      <li>
                        If needed, adjust database credentials in <code style={{ background: 'var(--bg-code)', padding: '1px 6px', borderRadius: '4px', color: 'var(--accent-rose)', border: '1px solid var(--border-color)' }}>db.php</code> (Default: <code style={{ color: 'var(--accent-blue)', fontWeight: 600 }}>root</code> / empty password).
                      </li>
                    </ul>
                  </div>

                  {/* 2. Run Server Options */}
                  <div style={{
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '14px',
                    padding: '16px'
                  }}>
                    <h4 style={{ margin: '0 0 12px 0', fontSize: '0.98rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Terminal size={16} /> 2. Run Server Options
                    </h4>

                    {/* Option A: XAMPP */}
                    <div style={{ marginBottom: '14px' }}>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
                        Option A (XAMPP):
                      </div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                        Place the <code style={{ color: 'var(--accent-rose)', fontWeight: 600 }}>candidate-files</code> folder in <code style={{ color: 'var(--text-secondary)' }}>C:/xampp/htdocs/</code> and visit:
                      </div>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        background: 'var(--bg-code)',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: '1px solid var(--border-color)'
                      }}>
                        <code style={{ fontSize: '0.82rem', color: 'var(--accent-blue)', fontWeight: 600 }}>http://localhost/candidate-files/</code>
                        <button
                          onClick={() => handleCopyText('url_xampp', 'http://localhost/candidate-files/')}
                          style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem' }}
                        >
                          {copyFeedback['url_xampp'] ? <Check size={14} color="#10B981" /> : <Copy size={14} />}
                        </button>
                      </div>
                    </div>

                    {/* Option B: PHP CLI */}
                    <div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
                        Option B (PHP CLI):
                      </div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                        Open terminal in the project folder and run:
                      </div>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        background: 'var(--bg-code)',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: '1px solid var(--border-color)',
                        marginBottom: '6px'
                      }}>
                        <code style={{ fontSize: '0.82rem', color: '#10b981', fontFamily: 'monospace', fontWeight: 600 }}>php -S localhost:8000</code>
                        <button
                          onClick={() => handleCopyText('cmd_php', 'php -S localhost:8000')}
                          style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem' }}
                        >
                          {copyFeedback['cmd_php'] ? <Check size={14} color="#10B981" /> : <Copy size={14} />}
                        </button>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Then open <code style={{ color: 'var(--accent-blue)', fontWeight: 600 }}>http://localhost:8000/index.html</code> in your browser.
                      </div>
                    </div>

                  </div>
                </div>

              </div>

              {/* RIGHT COLUMN: TIME TRACKER & SUBMISSION CHECKLIST */}
              <div style={{
                position: 'sticky',
                top: '88px',
                display: 'flex',
                flexDirection: 'column',
                gap: '24px'
              }}>

                {/* Sticky Time Tracker Card */}
                <div style={{
                  background: 'var(--bg-card)',
                  border: `1px solid ${
                    isTimeUp || isTimeCritical 
                      ? 'rgba(239, 68, 68, 0.5)' 
                      : isTimeWarning 
                        ? 'rgba(245, 158, 11, 0.5)' 
                        : 'var(--border-strong)'
                  }`,
                  borderRadius: '24px',
                  padding: '24px 28px',
                  boxShadow: 'var(--shadow-card)',
                  transition: 'all 0.3s ease'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '10px',
                        background: isTimeUp || isTimeCritical 
                          ? 'rgba(239, 68, 68, 0.14)' 
                          : isTimeWarning 
                            ? 'rgba(245, 158, 11, 0.14)' 
                            : 'rgba(59, 130, 246, 0.12)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: isTimeUp || isTimeCritical ? '#EF4444' : isTimeWarning ? '#F59E0B' : 'var(--accent-blue)'
                      }}>
                        <Clock size={20} className={isTimeUp || isTimeCritical ? "animate-pulse" : ""} />
                      </div>
                      <div>
                        <h3 style={{ margin: 0, fontSize: '1.15rem', color: 'var(--text-main)', fontWeight: 800 }}>
                          Time Tracker
                        </h3>
                        <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {isTimeUp 
                            ? '⚠️ 45-Minute Limit Exceeded' 
                            : isTestStarted && !isFinished 
                              ? '45-minute countdown active' 
                              : '45 minutes allocated'}
                        </p>
                      </div>
                    </div>

                    <span style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      padding: '4px 12px',
                      borderRadius: '12px',
                      background: isFinished 
                        ? 'var(--bg-subtle)' 
                        : isTimeUp || isTimeCritical
                          ? 'rgba(239,68,68,0.14)' 
                          : 'rgba(16,185,129,0.12)',
                      color: isFinished 
                        ? 'var(--text-muted)' 
                        : isTimeUp || isTimeCritical
                          ? '#EF4444' 
                          : '#10B981',
                      border: `1px solid ${
                        isFinished 
                          ? 'var(--border-color)' 
                          : isTimeUp || isTimeCritical
                            ? 'rgba(239,68,68,0.35)' 
                            : 'rgba(16,185,129,0.3)'
                      }`
                    }}>
                      {isFinished ? '✓ Finished' : isTimeUp ? '● Overtime (Ran Out of Time)' : isTestStarted ? '● In Progress' : 'Ready'}
                    </span>
                  </div>

                  {/* Countdown Digits */}
                  <div style={{
                    background: isTimeUp ? 'rgba(239, 68, 68, 0.08)' : 'var(--bg-tertiary)',
                    border: `1px solid ${isTimeUp ? 'rgba(239, 68, 68, 0.3)' : 'var(--border-color)'}`,
                    borderRadius: '18px',
                    padding: '20px',
                    textAlign: 'center',
                    marginBottom: '16px'
                  }}>
                    <div style={{ fontSize: '0.78rem', color: isTimeUp ? '#EF4444' : 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px', fontWeight: 700 }}>
                      {isTimeUp ? "⚠️ Timer Expired (Ran Out of Time)" : "Time Remaining"}
                    </div>
                    <div style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '3rem',
                      fontWeight: 800,
                      letterSpacing: '2px',
                      color: isTimeUp || isTimeCritical ? '#EF4444' : isTimeWarning ? '#F59E0B' : '#10B981',
                      lineHeight: 1
                    }}>
                      {formatTime(timeLeft)}
                    </div>

                    {/* Overtime tag if applicant ran out of time */}
                    {isTimeUp && (
                      <div style={{
                        marginTop: '8px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        background: 'rgba(239, 68, 68, 0.14)',
                        border: '1px solid rgba(239, 68, 68, 0.35)',
                        padding: '3px 10px',
                        borderRadius: '8px',
                        color: '#EF4444',
                        fontSize: '0.8rem',
                        fontWeight: 700
                      }}>
                        <AlertTriangle size={13} color="#EF4444" />
                        +{formatTime(overtimeSeconds)} Overtime (Recorded)
                      </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginTop: '12px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      <div>Elapsed: <strong style={{ color: isTimeUp ? '#EF4444' : 'var(--text-main)' }}>{formatTime(timeSpent)}</strong></div>
                      <div>Limit: <strong style={{ color: 'var(--text-main)' }}>45:00</strong></div>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div style={{ height: '6px', width: '100%', background: 'var(--bg-subtle)', borderRadius: '6px', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: `${progressPercent}%`,
                      background: isTimeUp || isTimeCritical 
                        ? 'linear-gradient(90deg, #F59E0B, #EF4444)' 
                        : 'linear-gradient(90deg, #3B82F6, #10B981)',
                      transition: 'width 1s linear'
                    }} />
                  </div>
                </div>

                {/* Submission Checklist & Action Card */}
                <div style={{
                  background: 'var(--bg-card)',
                  border: `1px solid ${isTimeUp ? 'rgba(239, 68, 68, 0.4)' : 'var(--border-color)'}`,
                  borderRadius: '24px',
                  padding: '24px 28px',
                  boxShadow: 'var(--shadow-card)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '1.3rem' }}>{isTimeUp ? '🔒' : '🏁'}</span>
                      <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--text-main)', fontWeight: 800 }}>
                        Submission Checklist
                      </h3>
                    </div>
                    <span style={{ fontSize: '0.78rem', color: isTimeUp ? '#EF4444' : 'var(--text-muted)', fontWeight: isTimeUp ? 700 : 500 }}>
                      {isTimeUp ? '🔒 LOCKED (Timer Expired)' : 'Self-verify before submitting:'}
                    </span>
                  </div>

                  {/* Locked Warning Banner when timer runs out */}
                  {isTimeUp && (
                    <div style={{
                      background: 'rgba(239, 68, 68, 0.1)',
                      border: '1px solid rgba(239, 68, 68, 0.35)',
                      borderRadius: '14px',
                      padding: '12px 14px',
                      marginBottom: '16px',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '10px'
                    }}>
                      <Lock size={18} color="#EF4444" style={{ flexShrink: 0, marginTop: '2px' }} />
                      <div>
                        <div style={{ color: '#EF4444', fontWeight: 800, fontSize: '0.86rem' }}>
                          Timer Ran Out — Submission Checklist Locked
                        </div>
                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.76rem', marginTop: '2px', lineHeight: 1.4 }}>
                          The 45-minute limit has expired. You are not able to check or modify items on the submission checklist. Please proceed to submit your notes for admin evaluation.
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Dynamic Alert if candidate attempts to click while locked */}
                  {lockedNotice && (
                    <div style={{
                      background: 'rgba(239, 68, 68, 0.14)',
                      color: '#EF4444',
                      border: '1px solid rgba(239, 68, 68, 0.4)',
                      borderRadius: '10px',
                      padding: '10px 14px',
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      marginBottom: '14px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      <AlertTriangle size={16} /> Time has expired! You cannot check items on the submission checklist.
                    </div>
                  )}

                  {/* Interactive Checklist */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                    {PRACTICAL_ASSESSMENT_INFO.checklist.map((item, index) => {
                      const isChecked = Boolean(checklist[item.id]);
                      return (
                        <div
                          key={item.id}
                          onClick={() => handleChecklistToggle(item.id)}
                          title={isTimeUp ? "Checklist is locked because timer ran out." : undefined}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '12px 14px',
                            borderRadius: '12px',
                            background: isChecked 
                              ? 'rgba(16, 185, 129, 0.1)' 
                              : isTimeUp 
                                ? 'rgba(239, 68, 68, 0.04)' 
                                : 'var(--bg-subtle)',
                            border: `1px solid ${
                              isChecked 
                                ? 'rgba(16, 185, 129, 0.4)' 
                                : isTimeUp 
                                  ? 'rgba(239, 68, 68, 0.25)' 
                                  : 'var(--border-color)'
                            }`,
                            cursor: (isTimeUp || isFinished) ? 'not-allowed' : 'pointer',
                            opacity: (isTimeUp && !isChecked) ? 0.55 : 1,
                            transition: 'all 0.2s'
                          }}
                        >
                          <div style={{
                            width: '20px',
                            height: '20px',
                            borderRadius: '6px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: isChecked 
                              ? '#10B981' 
                              : isTimeUp 
                                ? 'rgba(239, 68, 68, 0.15)' 
                                : 'var(--bg-secondary)',
                            border: isChecked ? 'none' : '1px solid var(--border-strong)',
                            color: isChecked ? '#fff' : '#EF4444',
                            flexShrink: 0,
                            transition: 'all 0.2s'
                          }}>
                            {isChecked ? (
                              <Check size={14} strokeWidth={3} />
                            ) : isTimeUp ? (
                              <Lock size={12} strokeWidth={2.5} />
                            ) : null}
                          </div>
                          <span style={{
                            fontSize: '0.88rem',
                            color: isChecked ? 'var(--text-main)' : isTimeUp ? 'var(--text-muted)' : 'var(--text-secondary)',
                            fontWeight: isChecked ? 600 : 500,
                            lineHeight: 1.4
                          }}>
                            {index + 1}. {item.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Candidate Notes / Remarks */}
                  <div style={{ marginBottom: '18px' }}>
                    <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>
                      Candidate Notes / Summary (Optional):
                    </label>
                    <textarea
                      value={candidateNotes}
                      onChange={(e) => setCandidateNotes(e.target.value)}
                      placeholder="e.g. Refactored query to PDO prepared statements with bindParam in api.php, added e.preventDefault() in index.html, styled container with w-full max-w-4xl mx-auto..."
                      rows={3}
                      disabled={isFinished}
                      className="input-field"
                      style={{
                        fontSize: '0.86rem',
                        resize: 'vertical'
                      }}
                    />
                  </div>

                  {/* Callout */}
                  <div style={{
                    background: 'rgba(245, 158, 11, 0.1)',
                    border: '1px dashed rgba(245, 158, 11, 0.35)',
                    borderRadius: '12px',
                    padding: '12px 16px',
                    marginBottom: '18px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px'
                  }}>
                    <span style={{ fontSize: '1.2rem' }}>📢</span>
                    <span style={{ color: 'var(--text-main)', fontSize: '0.9rem', fontWeight: 700 }}>
                      Let the interviewer know when you are finished!
                    </span>
                  </div>

                  {/* Submission Action */}
                  <button
                    onClick={() => setShowConfirmModal(true)}
                    className="btn btn-primary"
                    style={{
                      width: '100%',
                      padding: '14px 20px',
                      fontSize: '1rem',
                      fontWeight: 700,
                      borderRadius: '12px',
                      background: 'linear-gradient(135deg, #10B981, #059669)',
                      boxShadow: '0 4px 18px rgba(16, 185, 129, 0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px'
                    }}
                  >
                    <CheckSquare size={18} /> Complete & Submit Assessment
                  </button>

                </div>

              </div>

            </div>
          </>
        )}

      </div>

      {/* ── SUBMISSION CONFIRMATION MODAL ── */}
      {showConfirmModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'var(--bg-modal-backdrop)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '20px'
        }}>
          <div style={{
            maxWidth: '520px',
            width: '100%',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-strong)',
            borderRadius: '24px',
            padding: '28px',
            boxShadow: 'var(--shadow-float)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                background: 'rgba(59, 130, 246, 0.12)',
                color: 'var(--accent-blue)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Clock size={24} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--text-main)', fontWeight: 800 }}>
                  Submit Practical Assessment?
                </h3>
                <p style={{ margin: '2px 0 0 0', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  This will finalize and stop your 45-minute timer.
                </p>
              </div>
            </div>

            <div style={{
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border-color)',
              borderRadius: '16px',
              padding: '16px 20px',
              marginBottom: '20px',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '12px'
            }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', fontWeight: 600 }}>
                  Total Time Spent
                </span>
                <strong style={{ fontSize: '1.15rem', color: isTimeUp ? '#EF4444' : 'var(--accent-blue)' }}>
                  {formatElapsedText(timeSpent)}
                </strong>
                {isTimeUp && (
                  <span style={{ display: 'block', color: '#EF4444', fontSize: '0.72rem', fontWeight: 700 }}>
                    ⚠️ Exceeded by +{formatTime(overtimeSeconds)}
                  </span>
                )}
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', fontWeight: 600 }}>
                  Time Remaining
                </span>
                <strong style={{ fontSize: '1.15rem', color: isTimeUp ? '#EF4444' : '#10B981' }}>
                  {formatTime(timeLeft)}
                </strong>
              </div>
              <div style={{ gridColumn: 'span 2', borderTop: '1px solid var(--border-color)', paddingTop: '10px' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', fontWeight: 600 }}>
                  Checklist Items Verified {isTimeUp ? '(Locked)' : ''}
                </span>
                <strong style={{ fontSize: '0.95rem', color: 'var(--text-main)' }}>
                  {Object.values(checklist).filter(Boolean).length} of 4 items checked
                </strong>
                {isTimeUp && (
                  <div style={{ color: '#EF4444', fontSize: '0.74rem', marginTop: '3px' }}>
                    🔒 Timer ran out — unchecked items were locked from checking.
                  </div>
                )}
              </div>
            </div>

            {submitError && (
              <div style={{
                background: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.35)',
                color: '#EF4444',
                padding: '10px 14px',
                borderRadius: '10px',
                fontSize: '0.85rem',
                marginBottom: '16px'
              }}>
                {submitError}
              </div>
            )}

            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '20px' }}>
              Please let your interviewer know when you are finished. Are you ready to submit your assessment?
            </p>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setShowConfirmModal(false)}
                disabled={isSubmitting}
                className="btn btn-outline"
                style={{
                  padding: '10px 18px',
                  borderRadius: '10px'
                }}
              >
                Keep Working
              </button>
              <button
                onClick={handleFinalSubmit}
                disabled={isSubmitting}
                className="btn btn-primary"
                style={{
                  padding: '10px 24px',
                  borderRadius: '10px',
                  fontWeight: 700,
                  background: 'linear-gradient(135deg, #10B981, #059669)'
                }}
              >
                {isSubmitting ? 'Submitting...' : 'Yes, Submit Assessment'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
