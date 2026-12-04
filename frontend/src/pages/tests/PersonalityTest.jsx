import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Brain, Award, CheckSquare, ArrowRight, Clock } from 'lucide-react';
import { getApplicantSession } from '../../utils/auth';

const QUESTIONS = [
  { text: "I feel energized after spending time in a big group of people.", category: "teamwork" },
  { text: "I'd rather spend a weekend alone recharging than out socializing.", category: "stress" },
  { text: "I find it easy to strike up a conversation with strangers.", category: "teamwork" },
  { text: "I often rehearse conversations in my head before having them.", category: "detail" },
  { text: "Being the center of attention feels pretty natural to me.", category: "teamwork" },
  { text: "I trust concrete facts and past experience more than theories.", category: "detail" },
  { text: "I enjoy exploring abstract ideas and future possibilities.", category: "stress" },
  { text: "I prefer clear, step-by-step instructions over figuring it out myself.", category: "detail" },
  { text: "I often notice patterns and connections that others miss.", category: "detail" },
  { text: "I focus more on what's real and practical than on what could be.", category: "detail" },
  { text: "I make decisions based on logic more than on feelings.", category: "stress" },
  { text: "I weigh how a decision will affect people's feelings before I make it.", category: "teamwork" },
  { text: "I value fairness based on consistent rules over individual circumstances.", category: "detail" },
  { text: "I'm comfortable openly expressing empathy and emotional support.", category: "teamwork" },
  { text: "Being right matters more to me than keeping the peace.", category: "stress" },
  { text: "I like having a clear plan and sticking to it.", category: "detail" },
  { text: "I'd rather keep my options open than commit to something early.", category: "stress" },
  { text: "I feel genuinely satisfied when I finish tasks ahead of schedule.", category: "stress" },
  { text: "I tend to do my best work under the pressure of a looming deadline.", category: "stress" },
  { text: "I feel genuinely satisfied when I finish tasks ahead of schedule.", category: "teamwork" }
];

export default function PersonalityTest() {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState({});
  const [isFinished, setIsFinished] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPreCompleted, setIsPreCompleted] = useState(false);
  const [fetchedScore, setFetchedScore] = useState(0);
  const [fetchedStress, setFetchedStress] = useState(0);
  const [fetchedTeamwork, setFetchedTeamwork] = useState(0);
  const [fetchedDetail, setFetchedDetail] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [isTestStarted, setIsTestStarted] = useState(false);
  const [hasCheckedTerms, setHasCheckedTerms] = useState(false);
  const ITEMS_PER_PAGE = 10;
  const [timeLeft, setTimeLeft] = useState(300);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isTestStarted && !isFinished) {
      window.isTestActive = true;
      const handleBeforeUnload = (e) => {
        e.preventDefault();
        e.returnValue = '';
      };
      window.addEventListener('beforeunload', handleBeforeUnload);
      
      return () => {
        window.isTestActive = false;
        window.removeEventListener('beforeunload', handleBeforeUnload);
      };
    } else {
      window.isTestActive = false;
    }
  }, [isTestStarted, isFinished]);

  useEffect(() => {
    const session = getApplicantSession();
    if (!session) {
      navigate('/register', { replace: true });
      return;
    }
    const applicantId = session.id;

    const checkStatus = async () => {
      try {
        const res = await fetch(`/backend/api/tests/get_test_status.php?applicant_id=${applicantId}`);
        const data = await res.json();
        if (data.personality && data.personality.completed) {
          setFetchedScore(data.personality.overall_score);
          setFetchedStress(data.personality.stress || 0);
          setFetchedTeamwork(data.personality.teamwork || 0);
          setFetchedDetail(data.personality.detail || 0);
          setIsPreCompleted(true);
          setIsTestStarted(true);
          setIsFinished(true);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    checkStatus();
  }, [navigate]);

  useEffect(() => {
    let interval = null;
    if (isTestStarted && !isFinished && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else if (timeLeft === 0 && isTestStarted && !isFinished) {
      setIsFinished(true);
      submitTest();
    }
    return () => clearInterval(interval);
  }, [isTestStarted, isFinished, timeLeft]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const handleSliderChange = (index, value) => {
    setAnswers({ ...answers, [index]: parseInt(value) });
  };

  const isAllAnswered = Object.keys(answers).length === QUESTIONS.length;

  const calculateScore = () => {
    if (isPreCompleted) return fetchedScore;
    const total = Object.values(answers).reduce((a, b) => a + b, 0);
    return Math.round((total / (QUESTIONS.length * 5)) * 100);
  };

  const calculateSubScores = () => {
    let stress = 0, teamwork = 0, detail = 0;
    let maxStress = 0, maxTeamwork = 0, maxDetail = 0;
    QUESTIONS.forEach((q, index) => {
      const val = answers[index] || 3;
      if (q.category === 'stress') { stress += val; maxStress += 5; }
      if (q.category === 'teamwork') { teamwork += val; maxTeamwork += 5; }
      if (q.category === 'detail') { detail += val; maxDetail += 5; }
    });
    return {
      stress: Math.round((stress / maxStress) * 100),
      teamwork: Math.round((teamwork / maxTeamwork) * 100),
      detail: Math.round((detail / maxDetail) * 100)
    };
  };

  const submitTest = async () => {
    setIsSubmitting(true);
    const applicantId = localStorage.getItem('applicant_id');
    if (!applicantId) {
      alert('Applicant ID not found. Please register first.');
      return;
    }

    try {
      const subScores = calculateSubScores();
      await fetch('/backend/api/tests/submit_personality.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          applicant_id: applicantId, 
          overall_score: calculateScore(),
          stress_tolerance_score: subScores.stress,
          teamwork_score: subScores.teamwork,
          detail_oriented_score: subScores.detail
        })
      });
    } catch (error) {
      console.error('Error submitting test:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="assessment-container flex justify-center items-center" style={{ minHeight: '60vh' }}>
        <div className="animate-pulse text-muted">Loading test data...</div>
      </div>
    );
  }

  const getRealResult = () => {
    let sPct, tPct, dPct;

    if (isPreCompleted) {
      sPct = fetchedStress;
      tPct = fetchedTeamwork;
      dPct = fetchedDetail;
    } else {
      const subScores = calculateSubScores();
      sPct = subScores.stress;
      tPct = subScores.teamwork;
      dPct = subScores.detail;
    }

    return [
      { leftLabel: 'Anxious', rightLabel: 'Resilient', rightPct: sPct, color: '#10B981' },
      { leftLabel: 'Independent', rightLabel: 'Collaborative', rightPct: tPct, color: '#F59E0B' },
      { leftLabel: 'Big Picture', rightLabel: 'Detail-Oriented', rightPct: dPct, color: '#06B6D4' }
    ];
  };

  const TraitBar = ({ leftLabel, rightLabel, rightPct, color }) => {
    const isRightDominant = rightPct >= 50;
    const displayPct = isRightDominant ? rightPct : (100 - rightPct);
    const dominantLabel = isRightDominant ? rightLabel : leftLabel;

    return (
      <div style={{ marginBottom: '52px', padding: '0 12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '14px', fontWeight: 600 }}>
          <span style={{ color: !isRightDominant ? 'var(--text-main)' : 'var(--text-muted)' }}>{leftLabel}</span>
          <span style={{ color: isRightDominant ? 'var(--text-main)' : 'var(--text-muted)' }}>{rightLabel}</span>
        </div>
        
        <div style={{ position: 'relative', height: '8px', borderRadius: '999px', backgroundColor: color, opacity: 0.9 }}>
          {/* Slider Thumb */}
          <div 
            style={{ 
              position: 'absolute',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              width: '26px',
              height: '26px',
              borderRadius: '50%',
              backgroundColor: color,
              border: '5px solid var(--bg-secondary)',
              boxShadow: `0 0 12px ${color}66`,
              left: `${rightPct}%`, 
              zIndex: 10,
              transition: 'left 1s ease-out'
            }}
          />

          {/* Label below the thumb */}
          <div style={{
            position: 'absolute',
            top: '24px',
            left: `${rightPct}%`,
            transform: 'translateX(-50%)',
            color: color,
            fontWeight: '800',
            fontSize: '0.92rem',
            whiteSpace: 'nowrap',
            transition: 'left 1s ease-out'
          }}>
            {displayPct}% {dominantLabel}
          </div>
        </div>
      </div>
    );
  };

  if (isFinished) {
    const traits = getRealResult();

    return (
      <div className="assessment-container">
        <div className="glass-panel p-xl animate-fade-in" style={{ position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '8px', 
              background: 'rgba(59, 130, 246, 0.12)', 
              color: 'var(--accent-blue)', 
              padding: '8px 18px', 
              borderRadius: '999px', 
              fontSize: '0.85rem', 
              fontWeight: 'bold', 
              marginBottom: '20px', 
              border: '1px solid rgba(59, 130, 246, 0.25)' 
            }}>
              <Award size={18} /> Personality Profile Result
            </div>

            <h2 className="text-gradient mb-sm" style={{ fontSize: 'clamp(1.8rem, 4vw, 2.75rem)', textAlign: 'left', lineHeight: 1.15 }}>
              Your Assessment Results
            </h2>
            <p className="text-muted mb-xl" style={{ fontSize: '1.05rem', lineHeight: '1.7', textAlign: 'left', maxWidth: '90%' }}>
              Based on your answers, here is a breakdown of your key personality traits relative to the workplace.
            </p>
            
            <div className="mt-lg pt-xl mb-xl" style={{ borderTop: '1px solid var(--border-color)' }}>
              {traits.map((trait, idx) => (
                <TraitBar key={idx} {...trait} />
              ))}
            </div>

            {isSubmitting ? (
              <p className="text-center text-muted animate-pulse mt-xl" style={{ padding: '20px 0' }}>Saving your profile...</p>
            ) : (
              <div className="flex flex-col gap-md mt-xl pt-md" style={{ borderTop: '1px solid var(--border-color)' }}>
                <div className="pill mb-xs inline-flex mx-auto" style={{ 
                  background: 'rgba(16, 185, 129, 0.1)', 
                  color: '#10B981', 
                  border: '1px solid rgba(16, 185, 129, 0.25)',
                  padding: '8px 18px'
                }}>
                  <CheckSquare size={16} /> 
                  {isPreCompleted ? 'Previously Completed' : 'Profile Successfully Saved'}
                </div>
                <p className="text-center text-muted" style={{ fontSize: '0.95rem' }}>
                  All required assessments completed! Return to your dashboard to review your application status.
                </p>
                <div className="flex gap-md mt-xs" style={{ justifyContent: 'center' }}>
                  <Link to="/dashboard" className="btn btn-primary flex-1 flex items-center justify-center gap-sm" style={{ padding: '14px 28px', fontSize: '1rem', maxWidth: '320px' }}>
                    Return to Dashboard <ArrowRight size={18} />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!isTestStarted && !isFinished) {
    return (
      <div className="assessment-container">
        <div className="glass-panel p-lg animate-fade-in">
          <div className="flex items-center gap-md mb-xl">
            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(245, 158, 11, 0.12)', border: '1px solid rgba(245, 158, 11, 0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f59e0b' }}>
              <Brain size={24} />
            </div>
            <div>
              <h3 className="text-gradient" style={{ margin: 0 }}>Personality & Behavioral Profile</h3>
              <p className="text-muted" style={{ margin: 0, fontSize: '0.88rem' }}>Module 3 · 20 Statements (5 Minutes)</p>
            </div>
          </div>
          <div className="mb-lg" style={{ lineHeight: '1.6' }}>
            <p className="mb-sm text-muted">By proceeding with this Personality Assessment, you agree to the following terms:</p>
            <ul style={{ listStyleType: 'disc', paddingLeft: '20px', marginBottom: '28px' }} className="flex flex-col gap-sm text-muted">
              <li>You will have <strong>5 minutes</strong> to complete the assessment.</li>
              <li>You will answer all questions honestly and thoughtfully based on your true self.</li>
              <li>You will complete this assessment independently, without assistance from others.</li>
              <li>You understand that there are no "right" or "wrong" answers, only what accurately reflects your workplace style.</li>
              <li>You understand that your profile will be recorded as part of your application process.</li>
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
                  <strong>I agree to the assessment terms.</strong> I confirm that I will complete this test honestly and independently.
                </span>
              </label>
            </div>
          </div>
          <div className="flex justify-end">
            <button 
              className={`btn flex items-center gap-sm ${hasCheckedTerms ? 'btn-primary' : 'btn-outline'}`} 
              onClick={() => setIsTestStarted(true)}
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

  const totalPages = Math.ceil(QUESTIONS.length / ITEMS_PER_PAGE);
  const startIndex = currentPage * ITEMS_PER_PAGE;
  const currentQuestions = QUESTIONS.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  const isCurrentPageAnswered = currentQuestions.every((_, localIndex) => answers[startIndex + localIndex] !== undefined);
  const answeredCount = Object.keys(answers).length;
  const progressPct = Math.round((answeredCount / QUESTIONS.length) * 100);

  return (
    <div className="assessment-container">
      <div className="glass-panel p-lg animate-fade-in">
        {/* Header & Timer */}
        <div className="flex items-center justify-between mb-md" style={{ flexWrap: 'wrap', gap: '12px' }}>
          <div className="flex items-center gap-sm">
            <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(245, 158, 11, 0.12)', border: '1px solid rgba(245, 158, 11, 0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f59e0b' }}>
              <Brain size={20} />
            </div>
            <div>
              <h3 className="text-gradient" style={{ margin: 0, fontSize: '1.35rem' }}>Personality Assessment</h3>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Answered {answeredCount} of {QUESTIONS.length} statements</span>
            </div>
          </div>
          <div className="flex items-center gap-md">
            <div className="flex items-center gap-xs font-bold" style={{ fontSize: '1rem', padding: '6px 14px', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--accent-danger)', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: '999px' }}>
              <Clock size={16} /> {formatTime(timeLeft)}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div style={{ height: '6px', width: '100%', background: 'var(--bg-subtle)', borderRadius: '999px', overflow: 'hidden', marginBottom: '24px' }}>
          <div style={{ height: '100%', width: `${progressPct}%`, background: 'linear-gradient(90deg, #f59e0b, #10b981)', transition: 'width 0.3s ease' }} />
        </div>

        <div className="flex flex-col gap-md mb-xl">
          {currentQuestions.map((q, localIndex) => {
            const index = startIndex + localIndex;
            return (
              <div key={index} className="p-md" style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border-color)', borderRadius: '14px' }}>
                <h4 className="mb-md" style={{ fontWeight: 600, fontSize: '1.02rem', color: 'var(--text-main)' }}>
                  {index + 1}. {q.text}
                </h4>
                <div className="flex justify-between items-center gap-md text-muted" style={{ fontSize: '0.85rem', flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 600 }}>Strongly Disagree</span>
                  <div className="flex justify-center gap-sm" style={{ flex: 1 }}>
                    {[1, 2, 3, 4, 5].map((num) => {
                      const isSelected = answers[index] === num;
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => handleSliderChange(index, num)}
                          style={{
                            width: '44px',
                            height: '44px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderRadius: '10px',
                            border: isSelected ? '2px solid var(--accent-blue)' : '1px solid var(--border-strong)',
                            background: isSelected ? 'var(--accent-blue)' : 'var(--bg-secondary)',
                            color: isSelected ? '#ffffff' : 'var(--text-main)',
                            fontWeight: isSelected ? 700 : 600,
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            fontSize: '1rem',
                            boxShadow: isSelected ? '0 4px 12px rgba(59, 130, 246, 0.3)' : 'none'
                          }}
                        >
                          {num}
                        </button>
                      );
                    })}
                  </div>
                  <span style={{ fontWeight: 600 }}>Strongly Agree</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-between items-center mt-xl" style={{ paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
          <button 
            type="button"
            className="btn btn-outline"
            onClick={() => {
              window.scrollTo({ top: 0, behavior: 'smooth' });
              setCurrentPage(p => Math.max(0, p - 1));
            }}
            style={{ visibility: currentPage === 0 ? 'hidden' : 'visible' }}
          >
            Previous
          </button>
          <div className="text-muted" style={{ fontWeight: 600, fontSize: '0.9rem' }}>
            Page {currentPage + 1} of {totalPages}
          </div>
          {currentPage < totalPages - 1 ? (
            <button 
              type="button"
              className={`btn ${isCurrentPageAnswered ? 'btn-primary' : 'btn-disabled'}`}
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                setCurrentPage(p => p + 1);
              }}
              disabled={!isCurrentPageAnswered}
            >
              Next Page
            </button>
          ) : (
            <button 
              type="button"
              className={`btn flex items-center gap-sm ${isAllAnswered ? 'btn-primary' : 'btn-disabled'}`}
              onClick={() => {
                setIsFinished(true);
                submitTest();
              }}
              disabled={!isAllAnswered}
            >
              Finish Assessment <ArrowRight size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
