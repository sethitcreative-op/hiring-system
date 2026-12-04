import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Brain, ArrowLeft, ArrowRight, CheckCircle2, Sparkles, ChevronRight, ChevronLeft } from 'lucide-react';

const QUESTIONS = [
  { text: "I remain composed and patient when dealing with frustrated customers.", category: "stress" },
  { text: "I naturally enjoy collaborating with team members to resolve complex tickets.", category: "teamwork" },
  { text: "I meticulously review notes and account details before ending a call.", category: "detail" },
  { text: "I quickly adapt when software tools, scripts, or company policies change.", category: "stress" },
  { text: "I am comfortable handling feedback and coaching from team leaders positively.", category: "teamwork" },
  { text: "I consistently meet deadlines and arrive on schedule for all assigned shifts.", category: "detail" },
  { text: "I find it rewarding to de-escalate conflicts and turn negative situations around.", category: "stress" },
  { text: "I openly share helpful tips and best practices with newly joined colleagues.", category: "teamwork" },
  { text: "I double-check accurate customer information to prevent billing or shipping errors.", category: "detail" },
  { text: "High-volume call days motivate me rather than making me overwhelmed.", category: "stress" }
];

export default function MobilePersonalityTest() {
  const navigate = useNavigate();
  const applicantId = localStorage.getItem('applicant_id');

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isFinished, setIsFinished] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [overallScore, setOverallScore] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);

  useEffect(() => {
    if (!applicantId) {
      navigate('/mobile/register');
      return;
    }
  }, [applicantId, navigate]);

  const handleRatingSelect = (rating) => {
    const updatedAnswers = { ...answers, [currentIdx]: rating };
    setAnswers(updatedAnswers);

    // Auto-advance to next question for snappy mobile feel if not on the last question
    if (currentIdx < QUESTIONS.length - 1) {
      setTimeout(() => {
        setCurrentIdx(currentIdx + 1);
      }, 220);
    }
  };

  const calculateScores = () => {
    let totalScore = 0;
    let stressTotal = 0, stressCount = 0;
    let teamTotal = 0, teamCount = 0;
    let detailTotal = 0, detailCount = 0;

    QUESTIONS.forEach((q, idx) => {
      const rating = answers[idx] || 3;
      totalScore += rating;
      if (q.category === 'stress') { stressTotal += rating; stressCount++; }
      if (q.category === 'teamwork') { teamTotal += rating; teamCount++; }
      if (q.category === 'detail') { detailTotal += rating; detailCount++; }
    });

    const maxPoints = QUESTIONS.length * 5;
    const overall = Math.round((totalScore / maxPoints) * 100);
    const stress = Math.round((stressTotal / (stressCount * 5)) * 100);
    const teamwork = Math.round((teamTotal / (teamCount * 5)) * 100);
    const detail = Math.round((detailTotal / (detailCount * 5)) * 100);

    return { overall, stress, teamwork, detail };
  };

  const submitTest = async () => {
    setIsSubmitting(true);
    const { overall, stress, teamwork, detail } = calculateScores();
    setOverallScore(overall);
    setIsFinished(true);

    try {
      await fetch('/backend/api/tests/submit_personality.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicant_id: applicantId,
          overall_score: overall,
          stress_tolerance_score: stress,
          teamwork_score: teamwork,
          detail_oriented_score: detail
        })
      });
    } catch (err) {
      console.error('Error submitting personality test:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Pre-test Intro
  if (!hasStarted) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <button
          onClick={() => navigate('/mobile/dashboard')}
          style={{ background: 'none', border: 'none', color: '#60A5FA', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.84rem', cursor: 'pointer', padding: 0 }}
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </button>

        <div className="mobile-card" style={{ gap: '16px', textAlign: 'center', padding: '24px 20px' }}>
          <div style={{
            width: '56px', height: '56px', borderRadius: '18px',
            background: 'rgba(239, 68, 68, 0.15)', color: '#F87171',
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto'
          }}>
            <Brain size={28} />
          </div>

          <div>
            <h1 style={{ fontSize: '1.35rem', fontWeight: 800, margin: '0 0 6px' }}>Personality & Culture Assessment</h1>
            <p style={{ color: 'var(--mobile-muted)', fontSize: '0.84rem', margin: 0, lineHeight: 1.5 }}>
              10 quick statements exploring your work style, stress resilience, and team dynamics. There are no wrong answers!
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', textAlign: 'left', background: 'rgba(255, 255, 255, 0.03)', padding: '14px', borderRadius: '14px', border: '1px solid var(--mobile-card-border)' }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--mobile-muted)' }}>• Scale: <strong>1 (Strongly Disagree)</strong> to <strong>5 (Strongly Agree)</strong></div>
            <div style={{ fontSize: '0.78rem', color: 'var(--mobile-muted)' }}>• Estimated time: <strong>3 - 5 minutes</strong></div>
            <div style={{ fontSize: '0.78rem', color: 'var(--mobile-muted)' }}>• Answer honestly based on how you usually handle work situations.</div>
          </div>

          <button onClick={() => setHasStarted(true)} className="mobile-btn mobile-btn-primary">
            <span>Begin Assessment</span>
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    );
  }

  // Result View
  if (isFinished) {
    const scores = calculateScores();

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="mobile-card" style={{ textAlign: 'center', gap: '16px', padding: '28px 20px' }}>
          <div style={{
            width: '64px', height: '64px', borderRadius: '50%',
            background: 'rgba(16, 185, 129, 0.15)', color: '#34D399',
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto'
          }}>
            <CheckCircle2 size={36} />
          </div>

          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '0 0 4px' }}>Profile Complete!</h2>
            <p style={{ color: 'var(--mobile-muted)', fontSize: '0.84rem', margin: 0 }}>
              Your workplace personality assessment has been submitted.
            </p>
          </div>

          {/* Scores Breakdown */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ padding: '14px', background: 'rgba(59, 130, 246, 0.12)', borderRadius: '16px', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#60A5FA' }}>{scores.overall}%</div>
              <div style={{ fontSize: '0.74rem', color: 'var(--mobile-muted)', fontWeight: 600 }}>Overall Culture Compatibility</div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
              <div style={{ padding: '10px 4px', background: 'rgba(255, 255, 255, 0.04)', borderRadius: '12px', border: '1px solid var(--mobile-card-border)' }}>
                <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#34D399' }}>{scores.stress}%</div>
                <div style={{ fontSize: '0.66rem', color: 'var(--mobile-muted)' }}>Stress Tolerance</div>
              </div>
              <div style={{ padding: '10px 4px', background: 'rgba(255, 255, 255, 0.04)', borderRadius: '12px', border: '1px solid var(--mobile-card-border)' }}>
                <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#A78BFA' }}>{scores.teamwork}%</div>
                <div style={{ fontSize: '0.66rem', color: 'var(--mobile-muted)' }}>Teamwork</div>
              </div>
              <div style={{ padding: '10px 4px', background: 'rgba(255, 255, 255, 0.04)', borderRadius: '12px', border: '1px solid var(--mobile-card-border)' }}>
                <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#FBBF24' }}>{scores.detail}%</div>
                <div style={{ fontSize: '0.66rem', color: 'var(--mobile-muted)' }}>Attention to Detail</div>
              </div>
            </div>
          </div>

          <button onClick={() => navigate('/mobile/dashboard')} className="mobile-btn mobile-btn-primary">
            <span>Back to Assessment Hub</span>
          </button>
        </div>
      </div>
    );
  }

  // Active Test View
  const currentQ = QUESTIONS[currentIdx];
  const selectedRating = answers[currentIdx];
  const isLastQ = currentIdx === QUESTIONS.length - 1;
  const answeredCount = Object.keys(answers).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span style={{ fontSize: '0.74rem', color: '#F87171', fontWeight: 700 }}>
            STATEMENT {currentIdx + 1} OF {QUESTIONS.length}
          </span>
          <div style={{ width: '130px', height: '5px', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '999px', marginTop: '4px', overflow: 'hidden' }}>
            <div style={{ width: `${((currentIdx + 1) / QUESTIONS.length) * 100}%`, height: '100%', background: '#EF4444', borderRadius: '999px', transition: 'width 0.3s' }} />
          </div>
        </div>

        <span style={{ fontSize: '0.76rem', color: 'var(--mobile-muted)', fontWeight: 600 }}>
          {answeredCount} / {QUESTIONS.length} Answered
        </span>
      </div>

      {/* Question Card */}
      <div className="mobile-card" style={{ gap: '20px', padding: '24px 18px', textAlign: 'center' }}>
        <p style={{ fontSize: '1.1rem', fontWeight: 700, lineHeight: 1.5, margin: 0, minHeight: '66px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          "{currentQ.text}"
        </p>

        {/* 1 to 5 Rating Buttons */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--mobile-muted)', marginBottom: '8px', fontWeight: 600 }}>
            <span>Strongly Disagree</span>
            <span>Neutral</span>
            <span>Strongly Agree</span>
          </div>

          <div className="mobile-likert-grid">
            {[1, 2, 3, 4, 5].map((num) => {
              const active = selectedRating === num;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleRatingSelect(num)}
                  className={`mobile-likert-btn ${active ? 'active' : ''}`}
                >
                  <span style={{ fontSize: '1.15rem' }}>{num}</span>
                  <span style={{ fontSize: '0.62rem', marginTop: '2px', opacity: 0.8 }}>
                    {num === 1 ? 'Disagree' : num === 3 ? 'Neutral' : num === 5 ? 'Agree' : ''}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Navigation Controls */}
      <div style={{ display: 'flex', gap: '10px' }}>
        {currentIdx > 0 && (
          <button
            onClick={() => setCurrentIdx(currentIdx - 1)}
            className="mobile-btn mobile-btn-outline"
            style={{ flex: 1, padding: '13px' }}
          >
            <ChevronLeft size={18} />
            <span>Prev</span>
          </button>
        )}

        {isLastQ ? (
          <button
            onClick={submitTest}
            disabled={answeredCount < QUESTIONS.length || isSubmitting}
            className="mobile-btn mobile-btn-success"
            style={{ flex: 2, padding: '13px', opacity: answeredCount === QUESTIONS.length ? 1 : 0.5 }}
          >
            <span>{isSubmitting ? 'Submitting...' : 'Complete Profile'}</span>
            <CheckCircle2 size={18} />
          </button>
        ) : (
          <button
            onClick={() => setCurrentIdx(currentIdx + 1)}
            disabled={selectedRating === undefined}
            className="mobile-btn mobile-btn-primary"
            style={{ flex: 2, padding: '13px', opacity: selectedRating !== undefined ? 1 : 0.5 }}
          >
            <span>Next Statement</span>
            <ChevronRight size={18} />
          </button>
        )}
      </div>

    </div>
  );
}
