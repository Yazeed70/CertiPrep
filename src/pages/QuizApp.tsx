import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Award, CheckCircle, ChevronLeft, Play, XCircle, Trophy, RefreshCcw, Eye, RotateCcw, Home } from 'lucide-react';
import { firebaseService } from '../services/firebaseService';
import { Link } from 'react-router-dom';

const COURSES = [
  { id: 'P3.express', name: 'P#.express' },
  { id: 'PMP', name: 'PMP (قريباً)' },
  { id: 'Agile', name: 'Agile (قريباً)' }
];

export default function QuizApp() {
  const [gameState, setGameState] = useState<'welcome' | 'loading' | 'playing' | 'results' | 'review'>('welcome');
  const [userName, setUserName] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('P3.express');
  
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  
  // Track answers for review and retry
  const [userAnswers, setUserAnswers] = useState<{questionId: string, selectedOption: number, isCorrect: boolean}[]>([]);
  const [isRetryMode, setIsRetryMode] = useState(false);

  const startGame = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim()) return;
    
    setGameState('loading');
    
    try {
      // Seed if empty just to be safe
      await firebaseService.seedQuestionsIfEmpty();
      
      const fetchedQuestions = await firebaseService.getQuestions(selectedCourse);
      
      if (fetchedQuestions.length === 0) {
        alert('لا توجد أسئلة لهذه الدورة حالياً.');
        setGameState('welcome');
        return;
      }
      
      // Randomize questions for a better experience
      const shuffled = [...fetchedQuestions].sort(() => 0.5 - Math.random()).slice(0, 10); // Take 10 random questions
      
      setQuestions(shuffled);
      setGameState('playing');
      setCurrentQuestionIndex(0);
      setScore(0);
      setSelectedOption(null);
      setIsAnswered(false);
      setUserAnswers([]);
      setIsRetryMode(false);
    } catch (error) {
      console.error("Error loading questions:", error);
      alert('حدث خطأ أثناء جلب الأسئلة. تأكد من إعداد Firebase بشكل صحيح.');
      setGameState('welcome');
    }
  };

  const startRetryMode = () => {
    const incorrectQuestions = questions.filter((q, index) => {
      const ans = userAnswers.find(a => a.questionId === q.id);
      return ans && !ans.isCorrect;
    });

    if (incorrectQuestions.length === 0) return;

    setQuestions(incorrectQuestions);
    setGameState('playing');
    setCurrentQuestionIndex(0);
    // Score remains what they got for the first attempt, or maybe reset it for retry? Let's just track correct retries locally or not change main score
    setSelectedOption(null);
    setIsAnswered(false);
    setIsRetryMode(true);
    // Keep userAnswers from first attempt or clear them? Let's clear them for the retry session
    setUserAnswers([]); 
  };

  const handleOptionClick = (index: number) => {
    if (isAnswered) return;
    
    setSelectedOption(index);
    setIsAnswered(true);
    
    const currentQ = questions[currentQuestionIndex];
    const isCorrect = currentQ.options[index] === currentQ.correct_answer;
    
    setUserAnswers(prev => [...prev, {
      questionId: currentQ.id,
      selectedOption: index,
      isCorrect
    }]);

    if (isCorrect) {
      if (!isRetryMode) {
        setScore(prev => prev + 1);
      }
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10b981', '#fbbf24', '#6366f1']
      });
    }
  };

  const handleNextQuestion = async () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      if (!isRetryMode) {
        // Save score to Firebase on first attempt only
        try {
          // Calculate total score inside the async func
          const finalScore = userAnswers.filter(a => a.isCorrect).length;
          await firebaseService.saveScore(userName, selectedCourse, finalScore, questions.length);
        } catch(e) {
          console.error("Failed to save score", e);
        }
      }
      
      setGameState('results');
      if (score >= Math.ceil(questions.length / 2)) {
        setTimeout(() => {
          confetti({
            particleCount: 300,
            spread: 120,
            origin: { y: 0.4 },
            colors: ['#6366f1', '#ec4899', '#fbbf24', '#10b981']
          });
        }, 300);
      }
    }
  };

  const restart = () => {
    setGameState('welcome');
    setUserName('');
  };

  if (gameState === 'loading') {
    return (
      <div className="app-container">
        <div className="glass-card animate-fade-in" style={{ textAlign: 'center', padding: '5rem' }}>
          <div className="animate-pulse">
            <h2 className="title-gradient">جاري تحميل الأسئلة...</h2>
            <p className="text-secondary">يرجى الانتظار، نجهز لك التحدي!</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      {gameState === 'welcome' && (
        <div className="glass-card animate-fade-in">
          <div className="header">
            <div className="header-logo animate-pulse">
              <Award size={40} />
            </div>
            <h1 className="title-gradient">CertiPrep</h1>
            <p className="subtitle">منصة التدريب الذكية للشهادات الاحترافية</p>
          </div>

          <form onSubmit={startGame}>
            <div className="input-group">
              <label className="input-label">ما هو اسمك؟</label>
              <input 
                type="text" 
                className="text-input" 
                placeholder="أدخل اسمك هنا..." 
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label className="input-label">اختر الدورة المسجل فيها:</label>
              <select 
                className="select-input"
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
              >
                {COURSES.map(course => (
                  <option key={course.id} value={course.id} disabled={course.id !== 'P3.express'}>
                    {course.name}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn-primary w-full" style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}>
              <Play size={20} />
              ابدأ التدريب الآن
            </button>
          </form>
        </div>
      )}

      {gameState === 'playing' && (
        <div className="glass-card animate-fade-in">
          <div className="quiz-header">
            <div>
              <span className="text-secondary" style={{ fontSize: '0.9rem' }}>المتدرب: </span>
              <strong>{userName}</strong>
              {isRetryMode && <span className="text-secondary ml-2" style={{ color: '#fbbf24' }}> (وضع الإعادة)</span>}
            </div>
            {!isRetryMode && (
              <div className="score-badge">
                🏆 النقاط: {score}
              </div>
            )}
          </div>

          <div className="progress-container">
            <div 
              className="progress-bar" 
              style={{ width: `${((currentQuestionIndex) / questions.length) * 100}%` }}
            ></div>
          </div>

          <div style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>
            السؤال {currentQuestionIndex + 1} من {questions.length}
          </div>

          <h2 className="question-text">
            {questions[currentQuestionIndex].question_text}
          </h2>

          <div className="options-grid">
            {questions[currentQuestionIndex].options.map((option: string, index: number) => {
              let btnClass = "option-btn";
              if (isAnswered) {
                if (option === questions[currentQuestionIndex].correct_answer) {
                  btnClass += " correct";
                } else if (index === selectedOption) {
                  btnClass += " incorrect";
                }
              }

              return (
                <button 
                  key={index} 
                  className={btnClass}
                  onClick={() => handleOptionClick(index)}
                  disabled={isAnswered}
                >
                  <span>{option}</span>
                  {isAnswered && option === questions[currentQuestionIndex].correct_answer && <CheckCircle size={20} />}
                  {isAnswered && index === selectedOption && option !== questions[currentQuestionIndex].correct_answer && <XCircle size={20} />}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className={`feedback-box ${questions[currentQuestionIndex].options[selectedOption!] === questions[currentQuestionIndex].correct_answer ? 'correct' : 'incorrect'}`}>
              <div className="feedback-title">
                {questions[currentQuestionIndex].options[selectedOption!] === questions[currentQuestionIndex].correct_answer ? (
                  <><CheckCircle size={20} /> إجابة صحيحة!</>
                ) : (
                  <><XCircle size={20} /> إجابة خاطئة</>
                )}
              </div>
              {questions[currentQuestionIndex].feedback && (
                <p className="feedback-text">
                  {questions[currentQuestionIndex].feedback}
                </p>
              )}
            </div>
          )}

          {isAnswered && (
            <div className="next-btn-container animate-slide-right">
              <button className="btn-primary" onClick={handleNextQuestion} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {currentQuestionIndex < questions.length - 1 ? 'السؤال التالي' : 'إنهاء وعرض النتيجة'}
                <ChevronLeft size={20} />
              </button>
            </div>
          )}
        </div>
      )}

      {gameState === 'results' && (
        <div className="glass-card results-container animate-fade-in">
          <div className="medal-icon">
            <Trophy size={50} />
          </div>
          <h2 className="title-gradient">اكتمل التدريب!</h2>
          <p className="subtitle">أحسنت يا {userName}، إليك نتيجتك في تدريب {selectedCourse}</p>
          
          <div className="score-display">
            {score} / {questions.length}
          </div>

          <div className="stats-grid">
            <div className="stat-box">
              <div className="stat-value text-success">{score}</div>
              <div className="stat-label">إجابات صحيحة</div>
            </div>
            <div className="stat-box">
              <div className="stat-value text-error">{questions.length - score}</div>
              <div className="stat-label">إجابات خاطئة</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '2rem' }}>
            <button className="btn-primary" onClick={() => setGameState('review')} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.1)' }}>
              <Eye size={20} />
              مراجعة الإجابات
            </button>
            
            {questions.length - score > 0 && !isRetryMode && (
              <button className="btn-primary" onClick={startRetryMode} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(239, 68, 68, 0.2)' }}>
                <RotateCcw size={20} />
                إعادة المحاولة للأسئلة الخاطئة
              </button>
            )}

            <button className="btn-primary" onClick={restart} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <Home size={20} />
              العودة للرئيسية
            </button>
          </div>
        </div>
      )}

      {gameState === 'review' && (
        <div className="glass-card animate-fade-in">
          <h2 className="title-gradient" style={{ textAlign: 'center', marginBottom: '2rem' }}>مراجعة الإجابات</h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {questions.map((q, index) => {
              const ans = userAnswers.find(a => a.questionId === q.id);
              if (!ans) return null; // Should not happen

              return (
                <div key={q.id} style={{ background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: '12px', borderLeft: `4px solid ${ans.isCorrect ? 'var(--success-color)' : 'var(--error-color)'}` }}>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>{index + 1}. {q.question_text}</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.5rem' }}>
                    {q.options.map((opt: string, i: number) => {
                      let bg = 'rgba(255,255,255,0.05)';
                      let color = 'var(--text-secondary)';
                      
                      if (opt === q.correct_answer) {
                        bg = 'rgba(16, 185, 129, 0.2)';
                        color = 'var(--success-color)';
                      } else if (i === ans.selectedOption && !ans.isCorrect) {
                        bg = 'rgba(239, 68, 68, 0.2)';
                        color = 'var(--error-color)';
                      }

                      return (
                        <div key={i} style={{ padding: '0.8rem', borderRadius: '8px', background: bg, color: color, display: 'flex', justifyContent: 'space-between' }}>
                          <span>{opt}</span>
                          {opt === q.correct_answer && <CheckCircle size={18} />}
                          {i === ans.selectedOption && !ans.isCorrect && <XCircle size={18} />}
                        </div>
                      );
                    })}
                  </div>
                  {q.feedback && (
                    <div style={{ marginTop: '1rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                      <strong>شرح:</strong> {q.feedback}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div style={{ marginTop: '2rem', textAlign: 'center' }}>
            <button className="btn-primary" onClick={() => setGameState('results')} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <ChevronLeft size={20} />
              العودة للنتيجة
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
