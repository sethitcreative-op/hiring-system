import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Briefcase, ChevronRight, ChevronLeft, Award, CheckSquare, ArrowRight, Clock } from 'lucide-react';
import { getApplicantSession } from '../../utils/auth';

const QUESTIONS = [
  {
    id: 1,
    question: "Which of the following words is closest to the word in the question. REVAMP",
    options: ["Improve", "Excess", "Degrade", "Bad"],
    correct: 0
  },
  {
    id: 2,
    question: "Which of the following words is closest to the word in the question. ERADICATE",
    options: ["Launch", "Sow", "Remove", "Plough"],
    correct: 2
  },
  {
    id: 3,
    question: "Which of the following words is closest to the word in the question. AMICABLE",
    options: ["Friendly", "Hostile", "Aggressive", "Unfriendly"],
    correct: 0
  },
  {
    id: 4,
    question: "Fill in the blanks. Please _____ this form for our records.",
    options: ["fill", "filled", "filling", "fills"],
    correct: 0
  },
  {
    id: 5,
    question: "Identify the grammatically correct sentence:",
    options: ["She don’t like coffee.", "He haven’t seen the movie.", "They hasn’t arrived yet.", "We haven’t finished yet."],
    correct: 3
  },
  {
    id: 6,
    question: "Which sentence is grammatically incorrect?",
    options: ["The customer service team is available 24/7.", "Each representative are trained extensively.", "We strive to exceed customer expectation.", "Proper communication is essential in customer relation."],
    correct: 1
  },
  {
    id: 7,
    question: "Select the sentence with the appropriate use of punctuation:",
    options: ["Thank you for inquiry, we will respond shortly.", "Thank you for your inquiry; we will respond shortly.", "Thank you for your inquiry we will respond shortly.", "Thank you for your inquiry. We will respond shortly."],
    correct: 3
  },
  {
    id: 8,
    question: "Which salutation is appropriate for a formal email to a customer?",
    options: ["Hi", "Greetings", "Hey", "Hello"],
    correct: 1
  },
  {
    id: 9,
    question: "Which of the following is an input device?",
    options: ["Monitor", "Printer", "Keyboard", "Speakers"],
    correct: 2
  },
  {
    id: 10,
    question: "Which file extension is commonly used for a Word document?",
    options: [".doc", ".txt", ".exe", ".jpg"],
    correct: 0
  },
  {
    id: 11,
    question: "What is the purpose of the Ctrl + X keyboard shortcut?",
    options: ["Cut", "Copy", "Paste", "Undo"],
    correct: 0
  },
  {
    id: 12,
    question: "What is the purpose of the Ctrl + V keyboard shortcut?",
    options: ["Cut", "Copy", "Paste", "Undo"],
    correct: 2
  },
  {
    id: 13,
    question: "What is the purpose of the Ctrl + C keyboard shortcut?",
    options: ["Cut", "Copy", "Paste", "Undo"],
    correct: 1
  },
  {
    id: 14,
    question: "Which of the following is NOT a step-in negotiation?",
    options: ["Knowing available options", "Understanding what’s important to the customer", "Understanding what you can offer", "Listening to the issue"],
    correct: 3
  },
  {
    id: 15,
    question: "Why is it important for customer service representatives to become familiar with strategies for dealing with difficult customers?",
    options: ["Because all customers are unreasonable", "Because customers can spread negative publicity very quickly using the internet", "Because customers are never right", "Because customers can get dangerous"],
    correct: 1
  },
  {
    id: 16,
    question: "What is the first step in resolving conflict as a customer service representative?",
    options: ["Have an open mind and listen", "Use silence and time outs", "Focus on identifying the issue", "Focus resolution efforts on the issue"],
    correct: 0
  },
  {
    id: 17,
    question: "In the managing the issue phase of resolving customer complaints, how do you uncover information?",
    options: ["By looking up your company’s complaint policies.", "By asking the customer question.", "By looking up the product’s warranty.", "By asking your manager questions."],
    correct: 1
  },
  {
    id: 18,
    question: "What is the role of a training manager in a call center?",
    options: ["Oversee team leaders", "Create and provide training", "Offer performance reviews", "Recruit new employees"],
    correct: 1
  },
  {
    id: 19,
    question: "How can multi-tasking benefit a call center agent's job performance?",
    options: ["By enabling them to juggle multiple phone calls or callers at the same time.", "By enabling them to juggle conversations, computer programs, and knowledge bases at the same time.", "Agents could be working more than one job at a time.", "Agents don't need to worry about multi-tasking to do an effective job."],
    correct: 1
  },
  {
    id: 20,
    question: "The outbound call center is mainly used for:",
    options: ["Market Research", "Promotions", "Sales", "All of the above"],
    correct: 3
  },
  {
    id: 21,
    question: "Who handles most of the calls in a call center?",
    options: ["Customer Service Managers", "Customer Service Representative", "Team Leaders", "Training Managers"],
    correct: 1
  },
  {
    id: 22,
    question: "Who provides support to the Customer Service Representatives within a call center?",
    options: ["Team Leader", "Customer Service Manager", "Training Manager", "All of the above"],
    correct: 3
  },
  {
    id: 23,
    question: "Jeff works at a pet supply store. A customer walks in the front door, carrying a birdcage, yelling about how the door is broken. What is the first thing Jeff should do?",
    options: ["Replace the door.", "Replace the birdcage", "Give the customer a refund.", "Talk to a customer to understand the issue."],
    correct: 3
  },
  {
    id: 24,
    question: "What is active listening in a call center environment?",
    options: ["Listening completely without distraction.", "Listening, but forming your response while doing so.", "Listening to the first part of what someone is saying.", "Listening while doing other tasks."],
    correct: 0
  },
  {
    id: 25,
    question: "What is the appropriate response to a customer expressing dissatisfaction with a product?",
    options: ["“You should have read the instruction.”", "“We apologize for any inconvenience. How can we assist you further?”", "“It’s not our fault”", "“You’re wrong about the product”"],
    correct: 1
  },
  {
    id: 26,
    question: "Identify the sentence with appropriate use of possessive pronouns:",
    options: ["Them feedback is valuable.", "Their feedback is valuable.", "They’re feedback is valuable.", "There feedback is valuable."],
    correct: 1
  },
  {
    id: 27,
    question: "A customer is having difficulty understanding a complex product feature. What should you do?",
    options: ["Encourage them to figure it out independently.", "Provide a step-by-step guide via email.", "Offer to walk them through the feature over the phone or via a remote session.", "Suggest they contact technical support directly."],
    correct: 2
  },
  {
    id: 28,
    question: "A customer is irate and using offensive language. What is the appropriate response?",
    options: ["Match their tone and express frustration.", "Remain calm, apologize for any frustration, and address the issue professionally.", "Hang up the call immediately.", "Inform them that you won’t tolerate such behavior and end the call."],
    correct: 1
  },
  {
    id: 29,
    question: "A customer is experiencing technical issues. How do you troubleshoot the problem?",
    options: ["Ask the customer to fix the issue themselves.", "Transfer the call to the technical support team immediately.", "Gather information, attempt basic troubleshooting, and escalate if necessary.", "Advise the customer to contact their internet service provider."],
    correct: 2
  },
  {
    id: 30,
    question: "Which of the following is an example of a non-voice BPO service?",
    options: ["Call center support", "Email support", "Data entry", "Live chat support"],
    correct: 2
  }
];

export default function BPOTest() {
  const navigate = useNavigate();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isFinished, setIsFinished] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isTestStarted, setIsTestStarted] = useState(false);
  const [hasCheckedTerms, setHasCheckedTerms] = useState(false);
  const [isPreCompleted, setIsPreCompleted] = useState(false);
  const [fetchedScore, setFetchedScore] = useState(0);
  const [fetchedCorrect, setFetchedCorrect] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  
  // 12 minute timer
  const [timeLeft, setTimeLeft] = useState(720); 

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
        if (data.bpo && data.bpo.completed) {
          setFetchedScore(data.bpo.score_percentage);
          setFetchedCorrect(data.bpo.correct_answers);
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
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const handleSelect = (optionIndex) => {
    setAnswers({ ...answers, [currentQuestion]: optionIndex });
  };

  const handleNext = () => {
    if (currentQuestion < QUESTIONS.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setIsFinished(true);
      submitTest();
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const getCorrectCount = () => {
    if (isPreCompleted) return fetchedCorrect;
    let score = 0;
    QUESTIONS.forEach((q, index) => {
      if (answers[index] === q.correct) score++;
    });
    return score;
  };

  const calculateScore = () => {
    if (isPreCompleted) return fetchedScore;
    return Math.round((getCorrectCount() / QUESTIONS.length) * 100);
  };

  const submitTest = async () => {
    setIsSubmitting(true);
    const applicantId = localStorage.getItem('applicant_id');
    if (!applicantId) {
      console.warn('Applicant ID not found. Please register first.');
      setIsSubmitting(false);
      return;
    }

    try {
      await fetch('/backend/api/tests/submit_bpo.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          applicant_id: applicantId, 
          score_percentage: calculateScore(), 
          correct_answers: getCorrectCount(),
          total_questions: QUESTIONS.length 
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

  if (!isTestStarted) {
    return (
      <div className="assessment-container">
        <div className="glass-panel p-lg animate-fade-in">
          <div className="flex items-center gap-md mb-xl">
            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(14, 165, 233, 0.12)', border: '1px solid rgba(14, 165, 233, 0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0ea5e9' }}>
              <Briefcase size={24} />
            </div>
            <div>
              <h3 className="text-gradient" style={{ margin: 0 }}>BPO Knowledge Assessment</h3>
              <p className="text-muted" style={{ margin: 0, fontSize: '0.88rem' }}>Module 2 · 30 Multiple-Choice Questions (12 Minutes)</p>
            </div>
          </div>
          <div className="mb-lg" style={{ lineHeight: '1.6' }}>
            <p className="mb-sm text-muted">The purpose of this test is to evaluate your BPO, communication, and customer handling knowledge. These Multiple-Choice Questions (MCQs) assess situational problem-solving, grammar, and industry fundamentals.</p>
            <p className="mb-md text-muted">The test contains <strong>30 questions</strong> with a <strong>12-minute</strong> time limit. You will receive 1 point for each correct answer.</p>
            
            <h4 className="mb-xs" style={{ color: 'var(--text-main)' }}>Assessment Terms:</h4>
            <ul style={{ listStyleType: 'disc', paddingLeft: '20px', marginBottom: '28px' }} className="flex flex-col gap-sm text-muted">
              <li>You will complete this assessment independently, without assistance from others.</li>
              <li>You will not use any external resources, search engines, or AI tools to find the answers.</li>
              <li>The information you provide is true and accurate to the best of your knowledge.</li>
              <li>You understand that your score will be recorded as part of your application process.</li>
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
                  <strong>I agree to the assessment terms.</strong> I confirm that I will complete this test independently and without external assistance.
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
              I Agree & Start Test <ChevronRight size={18} />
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
          <div style={{ background: 'rgba(14, 165, 233, 0.12)', border: '1px solid rgba(14, 165, 233, 0.25)', width: '76px', height: '76px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
            <Award size={36} className="text-primary" />
          </div>
          <h3 className="mb-xs text-gradient">Assessment Complete!</h3>
          <p className="text-muted mb-lg">Your BPO knowledge score has been automatically recorded.</p>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }} className="mb-xl">
            <div className="p-md" style={{ background: 'var(--bg-subtle)', borderRadius: '14px', border: '1px solid var(--border-color)' }}>
              <div className="text-muted mb-xs" style={{ fontSize: '0.88rem', fontWeight: 600 }}>Final Score</div>
              <div className="text-primary" style={{ fontSize: '2.5rem', fontWeight: 800 }}>{calculateScore()} <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>%</span></div>
            </div>
            <div className="p-md" style={{ background: 'var(--bg-subtle)', borderRadius: '14px', border: '1px solid var(--border-color)' }}>
              <div className="text-muted mb-xs" style={{ fontSize: '0.88rem', fontWeight: 600 }}>Correct Answers</div>
              <div className="text-primary" style={{ fontSize: '2.5rem', fontWeight: 800 }}>{getCorrectCount()} <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>/ {QUESTIONS.length}</span></div>
            </div>
          </div>

          {isSubmitting ? (
            <p className="text-muted animate-pulse">Saving your score...</p>
          ) : (
            <div className="flex flex-col gap-md">
              <div className="pill mb-xs inline-flex mx-auto" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10B981', border: '1px solid rgba(16, 185, 129, 0.25)' }}>
                <CheckSquare size={16} /> {isPreCompleted ? 'Previously Completed' : 'Score Successfully Submitted'}
              </div>
              <p className="text-muted" style={{ fontSize: '0.92rem' }}>Great job! You can now proceed to the next assessment.</p>
              <Link to="/personality" className="btn btn-primary w-full flex items-center justify-center gap-sm" style={{ padding: '14px 24px' }}>
                Proceed to Personality Test <ArrowRight size={18} />
              </Link>
            </div>
          )}
        </div>
      </div>
    );
  }

  const q = QUESTIONS[currentQuestion];
  const progressPct = Math.round(((currentQuestion + 1) / QUESTIONS.length) * 100);
  const letters = ['A', 'B', 'C', 'D'];

  return (
    <div className="assessment-container">
      <div className="glass-panel p-lg animate-fade-in">
        {/* Header & Timer */}
        <div className="flex items-center justify-between mb-md" style={{ flexWrap: 'wrap', gap: '12px' }}>
          <div className="flex items-center gap-sm">
            <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(14, 165, 233, 0.12)', border: '1px solid rgba(14, 165, 233, 0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0ea5e9' }}>
              <Briefcase size={20} />
            </div>
            <div>
              <h3 className="text-gradient" style={{ margin: 0, fontSize: '1.35rem' }}>BPO Knowledge Test</h3>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Question {currentQuestion + 1} of {QUESTIONS.length}</span>
            </div>
          </div>
          <div className="flex items-center gap-md">
            <div className="flex items-center gap-xs font-bold" style={{ fontSize: '1rem', padding: '6px 14px', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--accent-danger)', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: '999px' }}>
              <Clock size={16} /> {formatTime(timeLeft)}
            </div>
            <div className="font-bold" style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', padding: '6px 12px', background: 'var(--bg-subtle)', border: '1px solid var(--border-color)', borderRadius: '999px' }}>
              {currentQuestion + 1} / {QUESTIONS.length}
            </div>
          </div>
        </div>

        {/* Question Progress Bar */}
        <div style={{ height: '6px', width: '100%', background: 'var(--bg-subtle)', borderRadius: '999px', overflow: 'hidden', marginBottom: '28px' }}>
          <div style={{ height: '100%', width: `${progressPct}%`, background: 'linear-gradient(90deg, var(--accent-blue), var(--accent-cyan))', transition: 'width 0.3s ease' }} />
        </div>

        {/* Question & Options */}
        <div className="mb-xl">
          <h3 className="mb-lg" style={{ fontSize: '1.25rem', lineHeight: 1.5, color: 'var(--text-main)' }}>
            {currentQuestion + 1}. {q.question}
          </h3>
          <div className="flex flex-col gap-sm">
            {q.options.map((opt, index) => {
              const isSelected = answers[currentQuestion] === index;
              return (
                <button
                  key={index}
                  type="button"
                  className={`option-button ${isSelected ? 'selected' : ''}`}
                  onClick={() => handleSelect(index)}
                  style={{ display: 'flex', alignItems: 'center', gap: '14px' }}
                >
                  <span style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '8px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    flexShrink: 0,
                    background: isSelected ? 'var(--accent-blue)' : 'var(--bg-secondary)',
                    color: isSelected ? '#ffffff' : 'var(--text-muted)',
                    border: isSelected ? '1px solid var(--accent-blue)' : '1px solid var(--border-strong)'
                  }}>
                    {letters[index] || index + 1}
                  </span>
                  <span style={{ flex: 1 }}>{opt}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Navigation Footer */}
        <div className="flex justify-between items-center" style={{ paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
          <button 
            type="button"
            className="btn btn-outline"
            onClick={handlePrevious}
            style={{ visibility: currentQuestion > 0 ? 'visible' : 'hidden' }}
          >
            <ChevronLeft size={18} /> Previous
          </button>

          <button 
            type="button"
            className={`btn ${answers[currentQuestion] !== undefined ? 'btn-primary' : 'btn-disabled'}`}
            onClick={handleNext}
            disabled={answers[currentQuestion] === undefined}
          >
            {currentQuestion === QUESTIONS.length - 1 ? 'Finish Test' : 'Next Question'} 
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
