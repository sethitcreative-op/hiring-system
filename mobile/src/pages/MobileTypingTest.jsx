import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Keyboard, ArrowLeft, Clock, Zap, CheckCircle2, RotateCcw } from 'lucide-react';

const SAMPLE_TEXT = "Typing is an essential communication skill in the BPO industry. It enables customer support agents to resolve inquiries with speed, professionalism, and accuracy. Focusing on correct finger placement and muscle memory allows your words to flow effortlessly across the screen. Stay relaxed, breathe steadily, and deliver quality responses with confidence.";

export default function MobileTypingTest() {
  const navigate = useNavigate();
  const applicantId = localStorage.getItem('applicant_id');

  const [input, setInput] = useState('');
  const [isActive, setIsActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(120); // 2 minutes mobile typing assessment
  const [wpm, setWpm] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [accuracy, setAccuracy] = useState(100);
  const [errors, setErrors] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);

  const inputRef = useRef(null);

  useEffect(() => {
    if (!applicantId) {
      navigate('/mobile/register');
      return;
    }
  }, [applicantId, navigate]);

  useEffect(() => {
    let timer = null;
    if (isActive && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            finishTest();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isActive, timeLeft]);

  const submitScore = async (finalWpm, finalAccuracy, finalErrors) => {
    setIsSubmitting(true);
    try {
      await fetch('/backend/api/tests/submit_typing.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicant_id: applicantId,
          wpm_score: finalWpm,
          accuracy: finalAccuracy,
          errors: finalErrors
        })
      });
    } catch (err) {
      console.error('Error submitting typing test:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const finishTest = () => {
    setIsActive(false);
    setIsFinished(true);

    let currentErrors = 0;
    for (let i = 0; i < input.length; i++) {
      if (input[i] !== SAMPLE_TEXT[i]) currentErrors++;
    }
    const correctChars = Math.max(0, input.length - currentErrors);
    const timeSpent = 120 - timeLeft;
    const minutes = timeSpent > 0 ? timeSpent / 60 : 1 / 60;
    const calculatedWpm = Math.max(0, Math.round((correctChars / 5) / minutes));
    const calculatedAcc = input.length > 0 ? Math.max(0, Math.round(((input.length - currentErrors) / input.length) * 100)) : 100;

    setWpm(calculatedWpm);
    setAccuracy(calculatedAcc);
    setErrors(currentErrors);

    submitScore(calculatedWpm, calculatedAcc, currentErrors);
  };

  const handleChange = (e) => {
    const val = e.target.value;
    if (!isActive && !isFinished) {
      setIsActive(true);
    }
    setInput(val);

    let currentErrors = 0;
    for (let i = 0; i < val.length; i++) {
      if (val[i] !== SAMPLE_TEXT[i]) currentErrors++;
    }
    setErrors(currentErrors);

    let currentAcc = 100;
    if (val.length > 0) {
      currentAcc = Math.max(0, ((val.length - currentErrors) / val.length) * 100);
    }
    setAccuracy(Math.round(currentAcc));

    const timeSpent = Math.max(1, 120 - timeLeft);
    const minutes = timeSpent / 60;
    const correctChars = Math.max(0, val.length - currentErrors);
    const instantWpm = Math.max(0, Math.round((correctChars / 5) / minutes));
    setWpm(instantWpm);

    if (val.length >= SAMPLE_TEXT.length) {
      finishTest();
    }
  };

  const startAssessment = () => {
    setHasStarted(true);
    setTimeout(() => {
      if (inputRef.current) inputRef.current.focus();
    }, 150);
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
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
            background: 'rgba(59, 130, 246, 0.15)', color: '#60A5FA',
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto'
          }}>
            <Keyboard size={28} />
          </div>

          <div>
            <h1 style={{ fontSize: '1.35rem', fontWeight: 800, margin: '0 0 6px' }}>Mobile Typing Assessment</h1>
            <p style={{ color: 'var(--mobile-muted)', fontSize: '0.84rem', margin: 0, lineHeight: 1.5 }}>
              Test your mobile keypad speed and accuracy. You have <strong>2 minutes</strong> to type the passage.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', textAlign: 'left', background: 'rgba(255, 255, 255, 0.03)', padding: '14px', borderRadius: '14px', border: '1px solid var(--mobile-card-border)' }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--mobile-muted)' }}>• Timer starts when you type your first letter.</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--mobile-muted)' }}>• Green letters are correct, red are mistakes.</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--mobile-muted)' }}>• Maintain accuracy for a higher score.</div>
          </div>

          <button onClick={startAssessment} className="mobile-btn mobile-btn-primary">
            <span>Begin Typing Test</span>
            <Zap size={18} />
          </button>
        </div>
      </div>
    );
  }

  // Result View
  if (isFinished) {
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
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '0 0 4px' }}>Assessment Complete!</h2>
            <p style={{ color: 'var(--mobile-muted)', fontSize: '0.84rem', margin: 0 }}>
              Your typing test has been submitted to recruitment.
            </p>
          </div>

          {/* Metrics */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
            <div style={{ padding: '12px 6px', background: 'rgba(255, 255, 255, 0.04)', borderRadius: '14px', border: '1px solid var(--mobile-card-border)' }}>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#60A5FA' }}>{wpm}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--mobile-muted)' }}>WPM Speed</div>
            </div>
            <div style={{ padding: '12px 6px', background: 'rgba(255, 255, 255, 0.04)', borderRadius: '14px', border: '1px solid var(--mobile-card-border)' }}>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#34D399' }}>{accuracy}%</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--mobile-muted)' }}>Accuracy</div>
            </div>
            <div style={{ padding: '12px 6px', background: 'rgba(255, 255, 255, 0.04)', borderRadius: '14px', border: '1px solid var(--mobile-card-border)' }}>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#EF4444' }}>{errors}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--mobile-muted)' }}>Errors</div>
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
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

      {/* Top Floating Stats HUD */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px',
        padding: '10px 14px', borderRadius: '16px', background: 'var(--mobile-card-bg)',
        border: '1px solid var(--mobile-card-border)', textAlign: 'center'
      }}>
        <div>
          <span style={{ fontSize: '0.7rem', color: 'var(--mobile-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
            <Clock size={12} /> Time
          </span>
          <span style={{ fontSize: '1.1rem', fontWeight: 800, color: timeLeft <= 20 ? '#EF4444' : '#60A5FA' }}>
            {formatTime(timeLeft)}
          </span>
        </div>
        <div>
          <span style={{ fontSize: '0.7rem', color: 'var(--mobile-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
            <Zap size={12} /> WPM
          </span>
          <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#34D399' }}>
            {wpm}
          </span>
        </div>
        <div>
          <span style={{ fontSize: '0.7rem', color: 'var(--mobile-muted)' }}>Accuracy</span>
          <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#A78BFA' }}>
            {accuracy}%
          </span>
        </div>
      </div>

      {/* Sample Passage View */}
      <div className="mobile-card" style={{ padding: '16px', maxHeight: '160px', overflowY: 'auto', lineHeight: 1.6, fontSize: '0.92rem' }}>
        {SAMPLE_TEXT.split('').map((char, index) => {
          let color = 'var(--mobile-muted)';
          if (index < input.length) {
            color = input[index] === char ? '#34D399' : '#EF4444';
          }
          return (
            <span key={index} style={{ color, transition: 'color 0.1s' }}>
              {char}
            </span>
          );
        })}
      </div>

      {/* Mobile Input Field */}
      <div className="mobile-input-group">
        <textarea
          ref={inputRef}
          rows={4}
          value={input}
          onChange={handleChange}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck="false"
          placeholder="Start typing the passage here..."
          className="mobile-input"
          style={{ fontSize: '1rem', lineHeight: 1.5, resize: 'none' }}
        />
      </div>

      <button onClick={finishTest} className="mobile-btn mobile-btn-outline" style={{ padding: '12px', fontSize: '0.86rem' }}>
        <span>Finish & Submit Score</span>
      </button>

    </div>
  );
}
