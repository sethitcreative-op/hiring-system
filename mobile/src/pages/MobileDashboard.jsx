import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Keyboard, Briefcase, Brain, CheckCircle2, AlertCircle, 
  ArrowRight, Award, Trophy, Sparkles, Send, Clock, Code
} from 'lucide-react';

export default function MobileDashboard() {
  const navigate = useNavigate();
  const applicantId = localStorage.getItem('applicant_id');
  const applicantName = localStorage.getItem('applicant_name') || 'Applicant';

  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!applicantId) {
      navigate('/mobile/register');
      return;
    }

    const fetchStatus = async () => {
      try {
        const response = await fetch(`/backend/api/tests/get_test_status.php?applicant_id=${applicantId}`);
        if (!response.ok) throw new Error('Failed to retrieve test status.');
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

    fetchStatus();
  }, [applicantId, navigate]);

  const position = (results?.applied_position || localStorage.getItem('applicant_position') || 'Agent').trim();
  const isWebDeveloper = position.toLowerCase().includes('web') || position.toLowerCase().includes('developer');
  const isAgent = !isWebDeveloper;

  const typingDone = results?.typing?.completed;
  const bpoDone = results?.bpo?.completed;
  const personalityDone = results?.personality?.completed;
  const codingDone = results?.coding?.completed;

  const totalTests = isWebDeveloper ? 1 : 3;
  const completedCount = isWebDeveloper 
    ? (codingDone ? 1 : 0) 
    : (typingDone ? 1 : 0) + (bpoDone ? 1 : 0) + (personalityDone ? 1 : 0);
  const progressPercent = Math.round((completedCount / totalTests) * 100);
  const allTestsCompleted = completedCount === totalTests;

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
    } catch (err) {
      console.error(err);
      setSubmitError('Failed to connect to recruitment server.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '14px' }}>
        <div style={{ width: '38px', height: '38px', borderRadius: '50%', border: '3px solid rgba(59, 130, 246, 0.2)', borderTopColor: '#3B82F6', animation: 'spin 1s linear infinite' }} />
        <span style={{ fontSize: '0.86rem', color: 'var(--mobile-muted)' }}>Loading assessment progress...</span>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

      {/* Greeting Banner */}
      <div className="mobile-card" style={{ padding: '18px 20px', background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.2) 0%, rgba(15, 23, 42, 0.85) 100%)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
          <div>
            <span style={{ fontSize: '0.74rem', color: '#60A5FA', fontWeight: 700, letterSpacing: '0.04em' }}>
              CANDIDATE DASHBOARD
            </span>
            <h1 style={{ fontSize: '1.35rem', fontWeight: 800, margin: '2px 0 0', letterSpacing: '-0.3px' }}>
              Hello, {applicantName} 👋
            </h1>
          </div>
          <span style={{
            fontSize: '0.7rem',
            fontWeight: 700,
            padding: '4px 10px',
            borderRadius: '999px',
            background: submitSuccess ? 'rgba(16, 185, 129, 0.2)' : 'rgba(59, 130, 246, 0.2)',
            color: submitSuccess ? '#34D399' : '#60A5FA',
            border: `1px solid ${submitSuccess ? 'rgba(16, 185, 129, 0.4)' : 'rgba(59, 130, 246, 0.4)'}`
          }}>
            {submitSuccess ? '✓ Application Submitted' : `ID: #${applicantId}`}
          </span>
        </div>

        {/* Progress bar */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '6px', fontWeight: 600 }}>
            <span style={{ color: 'var(--mobile-muted)' }}>Assessment Completion ({position})</span>
            <span style={{ color: progressPercent === 100 ? '#34D399' : '#60A5FA' }}>{completedCount} of {totalTests} ({progressPercent}%)</span>
          </div>
          <div style={{ width: '100%', height: '8px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '999px', overflow: 'hidden' }}>
            <div style={{
              width: `${progressPercent}%`,
              height: '100%',
              background: progressPercent === 100 
                ? 'linear-gradient(90deg, #10B981, #059669)'
                : 'linear-gradient(90deg, #3B82F6, #EF4444)',
              borderRadius: '999px',
              transition: 'width 0.4s ease'
            }} />
          </div>
        </div>
      </div>

      {/* Submitted Banner if already finalized */}
      {submitSuccess && (
        <div style={{
          padding: '16px',
          borderRadius: '18px',
          background: 'rgba(16, 185, 129, 0.14)',
          border: '1px solid rgba(16, 185, 129, 0.35)',
          display: 'flex',
          gap: '12px',
          alignItems: 'center'
        }}>
          <CheckCircle2 size={24} color="#34D399" style={{ flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#34D399' }}>Application Successfully Submitted!</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--mobile-muted)', marginTop: '2px' }}>
              Our recruitment team has received your test results. Expect an update within 24 hours.
            </div>
          </div>
        </div>
      )}

      {/* ────── Assessment Cards ────── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        
        {/* AGENT ONLY: 3 Assessments */}
        {isAgent && (
          <>
            {/* 1. Typing Assessment */}
            <div className="mobile-card" style={{ padding: '16px 18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '38px', height: '38px', borderRadius: '12px',
                background: typingDone ? 'rgba(16, 185, 129, 0.15)' : 'rgba(59, 130, 246, 0.15)',
                color: typingDone ? '#34D399' : '#60A5FA',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <Keyboard size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0 }}>Typing Speed Test</h3>
                <span style={{ fontSize: '0.74rem', color: 'var(--mobile-muted)' }}>Estimated: 3 minutes</span>
              </div>
            </div>

            {typingDone ? (
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#34D399', background: 'rgba(16, 185, 129, 0.12)', padding: '3px 8px', borderRadius: '8px' }}>
                ✓ Completed
              </span>
            ) : (
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#F59E0B', background: 'rgba(245, 158, 11, 0.12)', padding: '3px 8px', borderRadius: '8px' }}>
                Pending
              </span>
            )}
          </div>

          {typingDone ? (
            <div style={{ display: 'flex', gap: '16px', padding: '10px 14px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '12px', border: '1px solid var(--mobile-card-border)', marginTop: '4px' }}>
              <div>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#60A5FA' }}>{results.typing.wpm_score} <span style={{ fontSize: '0.7rem' }}>WPM</span></div>
                <div style={{ fontSize: '0.68rem', color: 'var(--mobile-muted)' }}>Net Speed</div>
              </div>
              <div style={{ borderLeft: '1px solid var(--mobile-card-border)', paddingLeft: '16px' }}>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#34D399' }}>{results.typing.accuracy}%</div>
                <div style={{ fontSize: '0.68rem', color: 'var(--mobile-muted)' }}>Accuracy</div>
              </div>
            </div>
          ) : (
            <Link to="/mobile/typing" className="mobile-btn mobile-btn-primary" style={{ padding: '11px', fontSize: '0.86rem' }}>
              <span>Start Typing Test</span>
              <ArrowRight size={16} />
            </Link>
          )}
        </div>

        {/* 2. BPO Test */}
        <div className="mobile-card" style={{ padding: '16px 18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '38px', height: '38px', borderRadius: '12px',
                background: bpoDone ? 'rgba(16, 185, 129, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                color: bpoDone ? '#34D399' : '#34D399',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <Briefcase size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0 }}>BPO Knowledge Test</h3>
                <span style={{ fontSize: '0.74rem', color: 'var(--mobile-muted)' }}>Estimated: 10 minutes</span>
              </div>
            </div>

            {bpoDone ? (
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#34D399', background: 'rgba(16, 185, 129, 0.12)', padding: '3px 8px', borderRadius: '8px' }}>
                ✓ Completed
              </span>
            ) : (
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#F59E0B', background: 'rgba(245, 158, 11, 0.12)', padding: '3px 8px', borderRadius: '8px' }}>
                Pending
              </span>
            )}
          </div>

          {bpoDone ? (
            <div style={{ display: 'flex', gap: '16px', padding: '10px 14px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '12px', border: '1px solid var(--mobile-card-border)', marginTop: '4px' }}>
              <div>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#34D399' }}>{results.bpo.score_percentage}%</div>
                <div style={{ fontSize: '0.68rem', color: 'var(--mobile-muted)' }}>BPO Score</div>
              </div>
              <div style={{ borderLeft: '1px solid var(--mobile-card-border)', paddingLeft: '16px' }}>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#60A5FA' }}>{results.bpo.correct_answers || 0} / {results.bpo.total_questions || 15}</div>
                <div style={{ fontSize: '0.68rem', color: 'var(--mobile-muted)' }}>Correct Answers</div>
              </div>
            </div>
          ) : (
            <Link to="/mobile/bpo" className="mobile-btn mobile-btn-primary" style={{ padding: '11px', fontSize: '0.86rem' }}>
              <span>Start BPO Test</span>
              <ArrowRight size={16} />
            </Link>
          )}
        </div>

        {/* 3. Personality Test */}
        <div className="mobile-card" style={{ padding: '16px 18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '38px', height: '38px', borderRadius: '12px',
                background: personalityDone ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                color: personalityDone ? '#34D399' : '#F87171',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <Brain size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0 }}>Personality Profile</h3>
                <span style={{ fontSize: '0.74rem', color: 'var(--mobile-muted)' }}>Estimated: 5 minutes</span>
              </div>
            </div>

            {personalityDone ? (
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#34D399', background: 'rgba(16, 185, 129, 0.12)', padding: '3px 8px', borderRadius: '8px' }}>
                ✓ Completed
              </span>
            ) : (
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#F59E0B', background: 'rgba(245, 158, 11, 0.12)', padding: '3px 8px', borderRadius: '8px' }}>
                Pending
              </span>
            )}
          </div>

          {personalityDone ? (
            <div style={{ padding: '10px 14px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '12px', border: '1px solid var(--mobile-card-border)', marginTop: '4px' }}>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#A78BFA' }}>{results.personality.overall_score || 85}% Match</div>
              <div style={{ fontSize: '0.68rem', color: 'var(--mobile-muted)' }}>Workplace Culture Alignment</div>
            </div>
          ) : (
            <Link to="/mobile/personality" className="mobile-btn mobile-btn-primary" style={{ padding: '11px', fontSize: '0.86rem' }}>
              <span>Start Personality Test</span>
              <ArrowRight size={16} />
            </Link>
          )}
        </div>
          </>
        )}

        {/* WEB DEVELOPER ONLY: Web Assessment */}
        {isWebDeveloper && (
          <div className="mobile-card" style={{ padding: '16px 18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                  width: '38px', height: '38px', borderRadius: '12px',
                  background: codingDone ? 'rgba(16, 185, 129, 0.15)' : 'rgba(56, 189, 248, 0.15)',
                  color: codingDone ? '#34D399' : '#38BDF8',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <Code size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0 }}>Web Developer Assessment</h3>
                  <span style={{ fontSize: '0.74rem', color: 'var(--mobile-muted)' }}>Live Technical Coding Test</span>
                </div>
              </div>

              {codingDone ? (
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#34D399', background: 'rgba(16, 185, 129, 0.12)', padding: '3px 8px', borderRadius: '8px' }}>
                  ✓ Completed
                </span>
              ) : (
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#F59E0B', background: 'rgba(245, 158, 11, 0.12)', padding: '3px 8px', borderRadius: '8px' }}>
                  Pending
                </span>
              )}
            </div>

            {codingDone ? (
              <div style={{ display: 'flex', gap: '16px', padding: '10px 14px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '12px', border: '1px solid var(--mobile-card-border)', marginTop: '4px' }}>
                <div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#38BDF8' }}>{results?.coding?.overall_score ?? 0}%</div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--mobile-muted)' }}>Overall Score</div>
                </div>
                <div style={{ borderLeft: '1px solid var(--mobile-card-border)', paddingLeft: '16px' }}>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#34D399' }}>{results?.coding?.total_tests_passed ?? 0}/{results?.coding?.total_tests ?? 3}</div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--mobile-muted)' }}>Challenges Passed</div>
                </div>
              </div>
            ) : (
              <div>
                <p style={{ fontSize: '0.78rem', color: 'var(--mobile-muted)', margin: '0 0 10px 0' }}>
                  Live compiler challenges with HTML/JS, PHP API, and Java OOP. Best taken on desktop, or launch below:
                </p>
                <Link to="/coding" className="mobile-btn mobile-btn-primary" style={{ padding: '11px', fontSize: '0.86rem' }}>
                  <span>Launch Web Assessment</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            )}
          </div>
        )}

      </div>

      {/* ────── Final Application Submission ────── */}
      {!submitSuccess && (
        <div className="mobile-card" style={{ gap: '12px', textAlign: 'center', padding: '20px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0 }}>Ready to Submit?</h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--mobile-muted)', margin: 0 }}>
            {allTestsCompleted 
              ? `All required assessments for ${position} completed! Submit your application for HR review.`
              : `Complete your required ${isWebDeveloper ? 'web developer assessment' : '3 assessments'} above to enable final application submission.`}
          </p>

          {submitError && (
            <div style={{ color: '#EF4444', fontSize: '0.78rem', fontWeight: 600 }}>
              {submitError}
            </div>
          )}

          <button
            onClick={handleSubmitApplication}
            disabled={!allTestsCompleted || submitting}
            className={`mobile-btn ${allTestsCompleted ? 'mobile-btn-success' : 'mobile-btn-outline'}`}
            style={{ opacity: allTestsCompleted ? 1 : 0.5, cursor: allTestsCompleted ? 'pointer' : 'not-allowed' }}
          >
            {submitting ? (
              <span>Submitting to HR...</span>
            ) : (
              <>
                <Send size={18} />
                <span>Submit Final Application</span>
              </>
            )}
          </button>
        </div>
      )}

    </div>
  );
}
