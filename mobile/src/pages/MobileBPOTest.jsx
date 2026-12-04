import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, ArrowLeft, ArrowRight, Clock, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';

const QUESTIONS = [
  {
    id: 1,
    question: "Which of the following words is closest in meaning to REVAMP?",
    options: ["Improve", "Excess", "Degrade", "Discard"],
    correct: 0
  },
  {
    id: 2,
    question: "Which of the following words is closest in meaning to ERADICATE?",
    options: ["Launch", "Duplicate", "Remove Completely", "Maintain"],
    correct: 2
  },
  {
    id: 3,
    question: "Which of the following words is closest in meaning to AMICABLE?",
    options: ["Friendly", "Hostile", "Aggressive", "Unhelpful"],
    correct: 0
  },
  {
    id: 4,
    question: "Fill in the blank: 'Please _____ this ticket before escalating to Tier 2.'",
    options: ["review", "reviewed", "reviewing", "reviews"],
    correct: 0
  },
  {
    id: 5,
    question: "Identify the grammatically correct sentence:",
    options: [
      "She don't like waiting on hold.",
      "He haven't received the confirmation email.",
      "They has arrived at the call center.",
      "We haven't finished processing your request yet."
    ],
    correct: 3
  },
  {
    id: 6,
    question: "Which salutation is most appropriate for a formal email to a customer?",
    options: ["Yo", "Dear Valued Customer / Greetings", "Hey you", "What's up"],
    correct: 1
  },
  {
    id: 7,
    question: "An upset customer is shouting about a billing mistake. What is the BEST first response?",
    options: [
      "Interrupt them and tell them shouting won't solve anything.",
      "Listen actively, acknowledge their frustration, and apologize for the inconvenience.",
      "Put them immediately on mute and transfer them without warning.",
      "Argue that it was probably a bank error and not company fault."
    ],
    correct: 1
  },
  {
    id: 8,
    question: "Which of the following is considered an input device in a call center workstation?",
    options: ["Monitor", "Printer", "USB Headset Microphone", "External Speaker"],
    correct: 2
  },
  {
    id: 9,
    question: "What does KPI typically stand for in a BPO environment?",
    options: [
      "Key Professional Indicator",
      "Key Performance Indicator",
      "Knowledge Process Integration",
      "Keyboard Performance Index"
    ],
    correct: 1
  },
  {
    id: 10,
    question: "Select the sentence with proper punctuation and capitalization:",
    options: [
      "Thank you for contacting us; we will gladly assist you today.",
      "Thank you for contacting us, we will gladly assist you today",
      "thank you for contacting Us we will assist you.",
      "Thank you for contacting us. We will, assist you today?"
    ],
    correct: 0
  }
];

export default function MobileBPOTest() {
  const navigate = useNavigate();
  const applicantId = localStorage.getItem('applicant_id');

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isFinished, setIsFinished] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes
  const [hasStarted, setHasStarted] = useState(false);

  useEffect(() => {
    if (!applicantId) {
      navigate('/mobile/register');
      return;
    }
  }, [applicantId, navigate]);

  useEffect(() => {
    let timer = null;
    if (hasStarted && !isFinished && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            submitTest();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [hasStarted, isFinished, timeLeft]);

  const handleSelectOption = (optionIdx) => {
    setAnswers({ ...answers, [currentIdx]: optionIdx });
  };

  const calculateResults = () => {
    let correct = 0;
    QUESTIONS.forEach((q, idx) => {
      if (answers[idx] === q.correct) correct++;
    });
    const percentage = Math.round((correct / QUESTIONS.length) * 100);
    return { correct, percentage };
  };

  const submitTest = async () => {
    setIsSubmitting(true);
    const { correct, percentage } = calculateResults();
    setCorrectCount(correct);
    setScore(percentage);
    setIsFinished(true);

    try {
      await fetch('/backend/api/tests/submit_bpo.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicant_id: applicantId,
          score_percentage: percentage,
          correct_answers: correct,
          total_questions: QUESTIONS.length
        })
      });
    } catch (err) {
      console.error('Error submitting BPO test:', err);
    } finally {
      setIsSubmitting(false);
    }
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
            background: 'rgba(16, 185, 129, 0.15)', color: '#34D399',
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto'
          }}>
            <Briefcase size={28} />
          </div>

          <div>
            <h1 style={{ fontSize: '1.35rem', fontWeight: 800, margin: '0 0 6px' }}>BPO Knowledge Test</h1>
            <p style={{ color: 'var(--mobile-muted)', fontSize: '0.84rem', margin: 0, lineHeight: 1.5 }}>
              10 multiple-choice questions assessing English proficiency, grammar, vocabulary, and customer support scenarios.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', textAlign: 'left', background: 'rgba(255, 255, 255, 0.03)', padding: '14px', borderRadius: '14px', border: '1px solid var(--mobile-card-border)' }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--mobile-muted)' }}>• Total Questions: <strong>10 questions</strong></div>
            <div style={{ fontSize: '0.78rem', color: 'var(--mobile-muted)' }}>• Time Allowed: <strong>10 minutes</strong></div>
            <div style={{ fontSize: '0.78rem', color: 'var(--mobile-muted)' }}>• Tap your choice and advance to the next question.</div>
          </div>

          <button onClick={() => setHasStarted(true)} className="mobile-btn mobile-btn-primary">
            <span>Start Assessment</span>
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    );
  }

  // Result View
  if (isFinished) {
    const passed = score >= 70;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="mobile-card" style={{ textAlign: 'center', gap: '16px', padding: '28px 20px' }}>
          <div style={{
            width: '64px', height: '64px', borderRadius: '50%',
            background: passed ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
            color: passed ? '#34D399' : '#EF4444',
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto'
          }}>
            <CheckCircle2 size={36} />
          </div>

          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '0 0 4px' }}>
              {passed ? 'Great Job!' : 'Test Completed'}
            </h2>
            <p style={{ color: 'var(--mobile-muted)', fontSize: '0.84rem', margin: 0 }}>
              Your BPO assessment results have been recorded.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div style={{ padding: '14px', background: 'rgba(255, 255, 255, 0.04)', borderRadius: '14px', border: '1px solid var(--mobile-card-border)' }}>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: passed ? '#34D399' : '#F59E0B' }}>{score}%</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--mobile-muted)' }}>Overall Score</div>
            </div>
            <div style={{ padding: '14px', background: 'rgba(255, 255, 255, 0.04)', borderRadius: '14px', border: '1px solid var(--mobile-card-border)' }}>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#60A5FA' }}>{correctCount} / {QUESTIONS.length}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--mobile-muted)' }}>Correct Answers</div>
            </div>
          </div>

          <button onClick={() => navigate('/mobile/dashboard')} className="mobile-btn mobile-btn-primary">
            <span>Return to Dashboard</span>
          </button>
        </div>
      </div>
    );
  }

  // Active Test View
  const currentQ = QUESTIONS[currentIdx];
  const isSelected = answers[currentIdx] !== undefined;
  const isLastQ = currentIdx === QUESTIONS.length - 1;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

      {/* Top Header HUD */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span style={{ fontSize: '0.74rem', color: '#60A5FA', fontWeight: 700 }}>
            QUESTION {currentIdx + 1} OF {QUESTIONS.length}
          </span>
          <div style={{ width: '120px', height: '5px', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '999px', marginTop: '4px', overflow: 'hidden' }}>
            <div style={{ width: `${((currentIdx + 1) / QUESTIONS.length) * 100}%`, height: '100%', background: '#3B82F6', borderRadius: '999px', transition: 'width 0.3s' }} />
          </div>
        </div>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '5px 10px', borderRadius: '10px', background: 'rgba(255, 255, 255, 0.06)', border: '1px solid var(--mobile-card-border)', fontSize: '0.8rem', fontWeight: 700, color: timeLeft <= 60 ? '#EF4444' : 'inherit' }}>
          <Clock size={13} />
          <span>{formatTime(timeLeft)}</span>
        </div>
      </div>

      {/* Question Card */}
      <div className="mobile-card" style={{ gap: '16px' }}>
        <h2 style={{ fontSize: '1.05rem', fontWeight: 700, lineHeight: 1.5, margin: 0 }}>
          {currentQ.question}
        </h2>

        {/* Options List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {currentQ.options.map((option, optIdx) => {
            const selected = answers[currentIdx] === optIdx;
            const letters = ['A', 'B', 'C', 'D'];

            return (
              <div
                key={optIdx}
                onClick={() => handleSelectOption(optIdx)}
                className={`mobile-choice-pill ${selected ? 'selected' : ''}`}
              >
                <div style={{
                  width: '26px', height: '26px', borderRadius: '8px',
                  background: selected ? '#3B82F6' : 'rgba(255, 255, 255, 0.08)',
                  color: selected ? '#FFFFFF' : 'var(--mobile-muted)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 800, fontSize: '0.78rem', flexShrink: 0
                }}>
                  {letters[optIdx]}
                </div>
                <span style={{ lineHeight: 1.4 }}>{option}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Navigation Buttons */}
      <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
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
            disabled={!isSelected || isSubmitting}
            className="mobile-btn mobile-btn-success"
            style={{ flex: 2, padding: '13px', opacity: isSelected ? 1 : 0.5 }}
          >
            <span>{isSubmitting ? 'Submitting...' : 'Submit BPO Test'}</span>
            <CheckCircle2 size={18} />
          </button>
        ) : (
          <button
            onClick={() => setCurrentIdx(currentIdx + 1)}
            disabled={!isSelected}
            className="mobile-btn mobile-btn-primary"
            style={{ flex: 2, padding: '13px', opacity: isSelected ? 1 : 0.5 }}
          >
            <span>Next Question</span>
            <ChevronRight size={18} />
          </button>
        )}
      </div>

    </div>
  );
}
