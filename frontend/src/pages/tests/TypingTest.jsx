import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Keyboard, CheckSquare, Award, ArrowRight, Clock, ArrowLeft } from 'lucide-react';
import { getApplicantSession } from '../../utils/auth';

const SAMPLE_TEXT = "Typing is a useful skill. It helps you work faster and better! You can write emails, reports, and code with ease. Are you ready to improve your typing speed? Practice makes perfect. Keep your fingers on the home row. Don't look at the keyboard while you type. Focus on the screen and let your muscle memory do the work. Remember to sit straight and take breaks! You will see progress over time. Keep up the good work and never give up. Good luck with your test today! To become truly fast, you need to practice daily. Make it a habit to type for at least ten minutes every morning. Before you know it, your speed will double! Always remember to breathe and stay relaxed. Tension in your hands will slow you down. Let your fingers glide across the keys like a professional pianist. You have the potential to be amazing. Keep pushing your limits and challenge yourself. Soon, you will type as fast as you can think. This is the ultimate goal of touch typing. Enjoy the journey and celebrate your small victories along the way.";

export default function TypingTest() {
  const navigate = useNavigate();
  const [input, setInput] = useState('');
  const [isActive, setIsActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(180);
  const [wpm, setWpm] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [accuracy, setAccuracy] = useState(100);
  const [errors, setErrors] = useState(0);
  const [isPreCompleted, setIsPreCompleted] = useState(false);
  
  const inputRef = useRef(null);

  // Pre-test states
  const [hasAgreed, setHasAgreed] = useState(false);
  const [isTestStarted, setIsTestStarted] = useState(false);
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
        if (data.typing && data.typing.completed) {
          setWpm(data.typing.wpm_score);
          setAccuracy(data.typing.accuracy);
          setErrors(data.typing.errors);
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
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      setIsActive(false);
      setIsFinished(true);
      
      const correctChars = input.length - errors;
      const finalWpm = Math.max(0, Math.round((correctChars / 5) / 3)); // 180 seconds = 3 minutes
      setWpm(finalWpm);
      submitScore(finalWpm, accuracy, errors);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const submitScore = async (finalWpm, finalAccuracy, finalErrors) => {
    setIsSubmitting(true);
    const applicantId = localStorage.getItem('applicant_id');
    if (!applicantId) {
      console.warn('Applicant ID not found. Score not submitted.');
      setIsSubmitting(false);
      return;
    }
    
    try {
      await fetch('/backend/api/tests/submit_typing.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicant_id: applicantId, wpm_score: finalWpm, accuracy: finalAccuracy, errors: finalErrors })
      });
    } catch (error) {
      console.error('Error submitting test:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    if (!isActive && !isFinished) {
      setIsActive(true);
    }
    const val = e.target.value;
    setInput(val);
    
    let currentErrors = 0;
    for (let i = 0; i < val.length; i++) {
      if (val[i] !== SAMPLE_TEXT[i]) {
        currentErrors++;
      }
    }
    setErrors(currentErrors);
    
    let currentAccuracy = 100;
    if (val.length > 0) {
      currentAccuracy = Math.max(0, ((val.length - currentErrors) / val.length) * 100);
    }
    setAccuracy(Math.round(currentAccuracy));
    
    if (val === SAMPLE_TEXT) {
      setIsActive(false);
      setIsFinished(true);
      
      const correctChars = val.length - currentErrors;
      const timeSpentSecs = 180 - timeLeft;
      const minutes = timeSpentSecs > 0 ? timeSpentSecs / 60 : 1/60;
      const finalWpm = Math.max(0, Math.round((correctChars / 5) / minutes));
      setWpm(finalWpm);
      submitScore(finalWpm, Math.round(currentAccuracy), currentErrors);
    }
  };

  const startTest = () => {
    setIsTestStarted(true);
    setTimeout(() => {
      if (inputRef.current) inputRef.current.focus();
    }, 100);
  };

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center" style={{ minHeight: '60vh' }}>
        <div className="text-muted">Loading assessment module...</div>
      </div>
    );
  }

  if (!isTestStarted) {
    return (
      <div className="assessment-container">
        <div className="glass-panel p-lg animate-fade-in">
          <div className="flex items-center justify-between mb-lg" style={{ flexWrap: 'wrap', gap: '12px' }}>
            <div className="flex items-center gap-sm">
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                background: 'rgba(37, 99, 235, 0.12)',
                border: '1px solid rgba(37, 99, 235, 0.25)',
                color: 'var(--accent-blue)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Keyboard size={22} />
              </div>
              <div>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>
                  Module 01 · BPO Assessment Track
                </span>
                <h3 style={{ margin: 0, color: 'var(--text-main)' }}>Typing Speed Assessment</h3>
              </div>
            </div>
            <Link to="/dashboard" className="btn btn-outline" style={{ padding: '8px 14px', fontSize: '0.84rem' }}>
              <ArrowLeft size={15} /> Back to Dashboard
            </Link>
          </div>
          
          <div className="mb-lg" style={{ lineHeight: '1.75', color: 'var(--text-muted)' }}>
            <h4 className="mb-xs" style={{ color: 'var(--text-main)' }}>Instructions &amp; Guidelines</h4>
            <p className="mb-md">Please read the following instructions carefully before proceeding:</p>
            
            <ul style={{ paddingLeft: '22px', marginBottom: '28px' }} className="flex flex-col gap-xs">
              <li>You will be given exactly <strong>3 minutes (180 seconds)</strong> to type the provided passage.</li>
              <li>The countdown timer will <strong>automatically start</strong> the moment you type your first character.</li>
              <li>Both speed (WPM) and accuracy are evaluated. Correct characters highlight in green; errors highlight in red.</li>
              <li>Do not use external tools, copy-paste, or automated text expanders.</li>
              <li>Ensure you are in a quiet environment and ready to focus before starting.</li>
            </ul>

            <div className="p-md" style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border-strong)', borderRadius: '14px' }}>
              <label className="flex items-start gap-sm" style={{ cursor: 'pointer' }}>
                <input 
                  type="checkbox" 
                  checked={hasAgreed} 
                  onChange={(e) => setHasAgreed(e.target.checked)} 
                  style={{ marginTop: '5px', width: '18px', height: '18px', accentColor: 'var(--accent-blue)', flexShrink: 0 }}
                />
                <span style={{ fontSize: '0.93rem', color: 'var(--text-main)', lineHeight: 1.55 }}>
                  <strong>I agree to the assessment terms.</strong> I confirm that I am completing this test independently and that my environment is prepared. I understand that my results will be automatically recorded upon completion.
                </span>
              </label>
            </div>
          </div>

          <div className="flex justify-end">
            <button 
              className={`btn ${hasAgreed ? 'btn-primary' : 'btn-disabled'}`} 
              onClick={startTest} 
              disabled={!hasAgreed}
              style={{ padding: '14px 28px', borderRadius: '12px' }}
            >
              <CheckSquare size={18} />
              <span>I'm Ready, Start Test</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isFinished) {
    return (
      <div className="assessment-container">
        <div className="glass-panel p-lg animate-fade-in text-center">
          <div style={{
            background: 'rgba(37, 99, 235, 0.12)',
            border: '1px solid rgba(37, 99, 235, 0.25)',
            width: '72px',
            height: '72px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px',
            color: 'var(--accent-blue)'
          }}>
            <Award size={36} />
          </div>
          <h3 className="mb-xs" style={{ color: 'var(--text-main)', fontSize: '1.65rem' }}>Typing Assessment Complete</h3>
          <p className="text-muted mb-lg">Your typing speed and accuracy metrics have been officially recorded.</p>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px' }} className="mb-xl">
            <div className="p-md" style={{ background: 'var(--bg-subtle)', borderRadius: '14px', border: '1px solid var(--border-color)' }}>
              <div className="text-muted mb-xs" style={{ fontSize: '0.82rem', fontWeight: 600, textTransform: 'uppercase' }}>Typing Speed</div>
              <div className="text-primary" style={{ fontSize: '2.2rem', fontWeight: 800, fontFamily: 'var(--font-heading)' }}>{wpm} <span style={{ fontSize: '0.95rem', color: 'var(--text-muted)', fontWeight: 600 }}>WPM</span></div>
            </div>
            <div className="p-md" style={{ background: 'var(--bg-subtle)', borderRadius: '14px', border: '1px solid var(--border-color)' }}>
              <div className="text-muted mb-xs" style={{ fontSize: '0.82rem', fontWeight: 600, textTransform: 'uppercase' }}>Time Elapsed</div>
              <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--text-main)', fontFamily: 'var(--font-heading)' }}>{180 - timeLeft} <span style={{ fontSize: '0.95rem', color: 'var(--text-muted)', fontWeight: 600 }}>sec</span></div>
            </div>
            <div className="p-md" style={{ background: 'var(--bg-subtle)', borderRadius: '14px', border: '1px solid var(--border-color)' }}>
              <div className="text-muted mb-xs" style={{ fontSize: '0.82rem', fontWeight: 600, textTransform: 'uppercase' }}>Accuracy</div>
              <div className="text-success" style={{ fontSize: '2.2rem', fontWeight: 800, fontFamily: 'var(--font-heading)' }}>{accuracy}<span style={{ fontSize: '0.95rem', color: 'var(--text-muted)', fontWeight: 600 }}>%</span></div>
            </div>
            <div className="p-md" style={{ background: 'var(--bg-subtle)', borderRadius: '14px', border: '1px solid var(--border-color)' }}>
              <div className="text-muted mb-xs" style={{ fontSize: '0.82rem', fontWeight: 600, textTransform: 'uppercase' }}>Errors</div>
              <div className="text-danger" style={{ fontSize: '2.2rem', fontWeight: 800, fontFamily: 'var(--font-heading)' }}>{errors}</div>
            </div>
          </div>

          {isSubmitting ? (
            <p className="text-muted">Saving your score...</p>
          ) : (
            <div className="flex flex-col gap-md" style={{ maxWidth: '420px', margin: '0 auto' }}>
              <div className="pill mx-auto" style={{ background: 'rgba(16, 185, 129, 0.12)', color: 'var(--accent-green)', border: '1px solid rgba(16, 185, 129, 0.28)' }}>
                <CheckSquare size={15} />
                <span>{isPreCompleted ? 'Previously Completed' : 'Score Successfully Submitted'}</span>
              </div>
              <p className="text-muted" style={{ fontSize: '0.9rem', margin: 0 }}>You may now proceed to the BPO Knowledge Test.</p>
              <Link to="/bpo" className="btn btn-primary w-full">
                <span>Proceed to BPO Knowledge Test</span>
                <ArrowRight size={18} />
              </Link>
            </div>
          )}
        </div>
      </div>
    );
  }

  const currentLiveWpm = 180 - timeLeft > 0
    ? Math.max(0, Math.round(((input.length - errors) / 5) / ((180 - timeLeft) / 60)))
    : 0;

  return (
    <div className="assessment-container">
      <div className="glass-panel p-lg animate-fade-in">
        <div className="flex items-center justify-between mb-lg" style={{ flexWrap: 'wrap', gap: '12px' }}>
          <div className="flex items-center gap-sm">
            <Keyboard size={24} className="text-primary" />
            <h3 style={{ margin: 0, color: 'var(--text-main)' }}>Typing Speed Assessment</h3>
          </div>

          {/* Live Metrics Strip */}
          <div className="flex items-center gap-sm" style={{ flexWrap: 'wrap' }}>
            <div className="pill" style={{ background: 'rgba(37, 99, 235, 0.1)', borderColor: 'rgba(37, 99, 235, 0.25)', color: 'var(--accent-blue)' }}>
              WPM: <strong>{currentLiveWpm}</strong>
            </div>
            <div className="pill" style={{ background: 'rgba(16, 185, 129, 0.1)', borderColor: 'rgba(16, 185, 129, 0.25)', color: 'var(--accent-green)' }}>
              Accuracy: <strong>{accuracy}%</strong>
            </div>
            <div className="pill" style={{ background: 'rgba(239, 68, 68, 0.1)', borderColor: 'rgba(239, 68, 68, 0.25)', color: 'var(--danger-color)', fontFamily: 'var(--font-mono)' }}>
              <Clock size={14} /> <strong>{formatTimer(timeLeft)}</strong>
            </div>
          </div>
        </div>
        
        <div className="mb-lg">
          <p className="text-muted mb-sm" style={{ fontSize: '0.94rem' }}>
            Type the passage below as quickly and accurately as you can. The 3-minute timer starts on your first keystroke.
          </p>
          <div
            className="p-lg"
            style={{
              background: 'var(--bg-tertiary)',
              userSelect: 'none',
              borderRadius: '16px',
              border: '1px solid var(--border-strong)',
              fontSize: '1.08rem',
              lineHeight: 1.85,
              letterSpacing: '0.01em'
            }}
          >
            {SAMPLE_TEXT.split('').map((char, index) => {
              let color = 'var(--text-muted)';
              let bg = 'transparent';
              if (index < input.length) {
                const isMatch = input[index] === char;
                color = isMatch ? 'var(--accent-green)' : 'var(--danger-color)';
                bg = isMatch ? 'transparent' : 'rgba(239, 68, 68, 0.14)';
              } else if (index === input.length) {
                bg = 'rgba(37, 99, 235, 0.2)';
                color = 'var(--text-main)';
              }
              return (
                <span
                  key={index}
                  style={{
                    color,
                    background: bg,
                    borderRadius: '2px',
                    fontWeight: index < input.length ? 600 : 400
                  }}
                >
                  {char}
                </span>
              );
            })}
          </div>
        </div>

        <textarea
          ref={inputRef}
          className="input-field"
          rows="4"
          value={input}
          onChange={handleChange}
          onPaste={(e) => e.preventDefault()}
          placeholder="Click here and begin typing the passage above..."
          style={{ resize: 'none', fontSize: '1.05rem', lineHeight: 1.6 }}
        />
      </div>
    </div>
  );
}
