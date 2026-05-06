import React, { useState, useEffect } from 'react';
import { firebaseService } from '../services/firebaseService';
import { Users, BookOpen, PlusCircle, Activity, RefreshCcw } from 'lucide-react';

export default function AdminDashboard() {
  const [scores, setScores] = useState<any[]>([]);
  const [questionsCount, setQuestionsCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // New Question Form State
  const [certName, setCertName] = useState('P3.express');
  const [qText, setQText] = useState('');
  const [opt1, setOpt1] = useState('');
  const [opt2, setOpt2] = useState('');
  const [opt3, setOpt3] = useState('');
  const [opt4, setOpt4] = useState('');
  const [correctOpt, setCorrectOpt] = useState('1');
  const [feedback, setFeedback] = useState('');

  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const allScores = await firebaseService.getScores();
      setScores(allScores);
      
      const allQ = await firebaseService.getAllQuestions();
      setQuestionsCount(allQ.length);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qText || !opt1 || !opt2) return;

    setIsAdding(true);
    const options = [opt1, opt2];
    if (opt3) options.push(opt3);
    if (opt4) options.push(opt4);

    const correctAnswerText = options[parseInt(correctOpt) - 1];

    try {
      await firebaseService.addQuestion({
        certificate_name: certName,
        question_text: qText,
        options: options,
        correct_answer: correctAnswerText,
        feedback: feedback
      });
      alert('تمت إضافة السؤال بنجاح!');
      setQText(''); setOpt1(''); setOpt2(''); setOpt3(''); setOpt4(''); setFeedback(''); setCorrectOpt('1');
      fetchData();
    } catch(e) {
      alert('حدث خطأ أثناء الإضافة.');
    } finally {
      setIsAdding(false);
    }
  };

  const handleForceSeed = async () => {
    if (confirm("هل أنت متأكد من رغبتك في حذف الأسئلة القديمة لشهادة P3.express وإضافة الأسئلة الجديدة من الملف؟")) {
      setLoading(true);
      try {
        await firebaseService.forceSeedQuestions();
        alert("تم تحديث بنك الأسئلة بنجاح!");
        fetchData();
      } catch (e) {
        console.error(e);
        alert("حدث خطأ أثناء تحديث الأسئلة.");
      } finally {
        setLoading(false);
      }
    }
  };

  if (loading) {
    return (
      <div className="app-container" style={{ textAlign: 'center', paddingTop: '5rem' }}>
        <h2 className="title-gradient animate-pulse">جاري تحميل البيانات...</h2>
      </div>
    );
  }

  return (
    <div className="app-container" style={{ maxWidth: '1000px' }}>
      <div className="header" style={{ marginBottom: '2rem' }}>
        <div className="header-logo animate-pulse">
          <Activity size={40} />
        </div>
        <h1 className="title-gradient">لوحة تحكم المشرف</h1>
        <p className="subtitle">إحصائيات النظام وإدارة المحتوى</p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
        <button onClick={handleForceSeed} className="btn-primary" style={{ background: 'var(--error-color)', padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
          <RefreshCcw size={16} style={{ display: 'inline', marginRight: '5px' }} />
          تحديث بنك الأسئلة (حذف وإعادة إضافة)
        </button>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', marginBottom: '3rem' }}>
        <div className="stat-box" style={{ textAlign: 'center' }}>
          <Users size={30} color="var(--primary-color)" style={{ marginBottom: '10px' }} />
          <div className="stat-value">{scores.length}</div>
          <div className="stat-label">إجمالي الاختبارات المجراة</div>
        </div>
        <div className="stat-box" style={{ textAlign: 'center' }}>
          <BookOpen size={30} color="var(--secondary-color)" style={{ marginBottom: '10px' }} />
          <div className="stat-value">{questionsCount}</div>
          <div className="stat-label">إجمالي الأسئلة في البنك</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        {/* Scores Table */}
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px' }}>
            <Users size={20} />
            سجل الطلاب
            <button onClick={fetchData} style={{ background: 'none', color: 'var(--text-secondary)', marginRight: 'auto' }}>
              <RefreshCcw size={16} />
            </button>
          </h2>
          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {scores.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', textAlign: 'center' }}>لا توجد سجلات حتى الآن.</p>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right' }}>
                <thead>
                  <tr style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    <th style={{ padding: '10px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>الاسم</th>
                    <th style={{ padding: '10px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>الشهادة</th>
                    <th style={{ padding: '10px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>النتيجة</th>
                    <th style={{ padding: '10px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>التاريخ</th>
                  </tr>
                </thead>
                <tbody>
                  {scores.map((s, i) => (
                    <tr key={s.id} style={{ background: i % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'transparent' }}>
                      <td style={{ padding: '10px' }}>{s.student_name}</td>
                      <td style={{ padding: '10px' }}>{s.certificate_name}</td>
                      <td style={{ padding: '10px' }}>
                        <span className={s.score >= s.total / 2 ? 'text-success' : 'text-error'} style={{ fontWeight: 'bold' }}>
                          {s.score} / {s.total}
                        </span>
                      </td>
                      <td style={{ padding: '10px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {s.timestamp?.toDate().toLocaleDateString('ar-SA') || ''}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Add Question Form */}
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px' }}>
            <PlusCircle size={20} />
            إضافة سؤال جديد
          </h2>
          <form onSubmit={handleAddQuestion} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label className="input-label" style={{ fontSize: '0.9rem' }}>الشهادة</label>
              <select className="select-input" style={{ padding: '0.8rem' }} value={certName} onChange={e => setCertName(e.target.value)}>
                <option value="P3.express">P3.express</option>
                <option value="PMP">PMP</option>
                <option value="Agile">Agile</option>
              </select>
            </div>
            <div>
              <label className="input-label" style={{ fontSize: '0.9rem' }}>نص السؤال</label>
              <textarea required className="text-input" style={{ padding: '0.8rem', minHeight: '80px', resize: 'vertical' }} value={qText} onChange={e => setQText(e.target.value)}></textarea>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="input-label" style={{ fontSize: '0.8rem' }}>الخيار 1 (مطلوب)</label>
                <input required type="text" className="text-input" style={{ padding: '0.6rem' }} value={opt1} onChange={e => setOpt1(e.target.value)} />
              </div>
              <div>
                <label className="input-label" style={{ fontSize: '0.8rem' }}>الخيار 2 (مطلوب)</label>
                <input required type="text" className="text-input" style={{ padding: '0.6rem' }} value={opt2} onChange={e => setOpt2(e.target.value)} />
              </div>
              <div>
                <label className="input-label" style={{ fontSize: '0.8rem' }}>الخيار 3 (اختياري)</label>
                <input type="text" className="text-input" style={{ padding: '0.6rem' }} value={opt3} onChange={e => setOpt3(e.target.value)} />
              </div>
              <div>
                <label className="input-label" style={{ fontSize: '0.8rem' }}>الخيار 4 (اختياري)</label>
                <input type="text" className="text-input" style={{ padding: '0.6rem' }} value={opt4} onChange={e => setOpt4(e.target.value)} />
              </div>
            </div>

            <div>
              <label className="input-label" style={{ fontSize: '0.9rem' }}>الإجابة الصحيحة</label>
              <select className="select-input" style={{ padding: '0.8rem' }} value={correctOpt} onChange={e => setCorrectOpt(e.target.value)}>
                <option value="1">الخيار 1</option>
                <option value="2">الخيار 2</option>
                {opt3 && <option value="3">الخيار 3</option>}
                {opt4 && <option value="4">الخيار 4</option>}
              </select>
            </div>

            <div>
              <label className="input-label" style={{ fontSize: '0.9rem' }}>تغذية راجعة / شرح (اختياري)</label>
              <textarea className="text-input" style={{ padding: '0.8rem', minHeight: '60px', resize: 'vertical' }} value={feedback} onChange={e => setFeedback(e.target.value)}></textarea>
            </div>

            <button type="submit" disabled={isAdding} className="btn-primary" style={{ marginTop: '0.5rem', padding: '0.8rem' }}>
              {isAdding ? 'جاري الإضافة...' : 'إضافة السؤال'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
