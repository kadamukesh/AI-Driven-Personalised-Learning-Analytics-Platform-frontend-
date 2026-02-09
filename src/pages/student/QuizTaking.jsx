import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';
import quizService from '../../services/quizService';
import { HiClock, HiCheck, HiExclamation } from 'react-icons/hi';
import toast from 'react-hot-toast';

const QuizTaking = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const data = await quizService.startQuiz(quizId);
        // Backend returns: { quiz: {...}, questions: [...] }
        setQuiz(data.quiz);
        setQuestions(data.questions);
        setTimeLeft(data.quiz.durationMinutes * 60);
      } catch (err) {
        toast.error('Could not start quiz');
        navigate(-1);
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [quizId]);

  const [questions, setQuestions] = useState([]);

  useEffect(() => {
    if (timeLeft <= 0 || loading || submitting) return;
    
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, loading, submitting]);

  const handleOptionChange = (questionId, value) => {
    setAnswers({ ...answers, [questionId]: value });
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (submitting) return;

    if (!e && timeLeft > 0) {
      // Auto submit on timeout doesn't need confirmation
    } else if (!window.confirm('Are you sure you want to submit?')) {
      return;
    }

    setSubmitting(true);
    try {
      const response = await quizService.submitQuiz(quizId, {
        answers,
        timeTaken: Math.round((quiz.durationMinutes * 60 - timeLeft))
      });
      toast.success('Quiz submitted successfully!');
      navigate(`/student/quizzes/result/${response.id}`);
    } catch (err) {
      toast.error('Failed to submit quiz');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) return <Loader className="min-h-[400px]" />;
  if (!quiz) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-20">
      {/* Header Sticky Bar */}
      <div className="sticky top-16 z-20 bg-dark-900/80 backdrop-blur border-b border-dark-700 p-4 -mx-6 mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">{quiz.title}</h1>
          <p className="text-sm text-dark-400">{questions.length} Questions</p>
        </div>
        <div className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-xl ${timeLeft < 60 ? 'bg-red-500/20 text-red-400 animate-pulse' : 'bg-dark-800 text-primary-400'}`}>
          <HiClock className="w-6 h-6" />
          {formatTime(timeLeft)}
        </div>
      </div>

      {/* Questions */}
      <div className="space-y-6">
        {questions.map((q, index) => (
          <Card key={q.id} className="p-6">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center text-white font-bold flex-shrink-0">
                {index + 1}
              </div>
              <div className="flex-1">
                <p className="text-lg text-white font-medium">{q.questionText}</p>
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant="primary">{q.questionType}</Badge>
                  <span className="text-dark-500 text-sm">{q.marks} Marks</span>
                </div>
              </div>
            </div>

            {/* Options */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-12">
              {(() => {
                  let opts = [];
                  try {
                      opts = typeof q.options === 'string' ? JSON.parse(q.options) : (q.options || []);
                  } catch (e) {
                      opts = [];
                  }
                  return opts.map((opt, i) => (
                    <label 
                      key={i}
                      className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        answers[q.id] === opt 
                          ? 'border-primary-500 bg-primary-500/10 text-white' 
                          : 'border-dark-700 bg-dark-800/50 text-dark-300 hover:border-dark-600'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`question-${q.id}`}
                        value={opt}
                        checked={answers[q.id] === opt}
                        onChange={() => handleOptionChange(q.id, opt)}
                        className="hidden"
                      />
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${answers[q.id] === opt ? 'border-primary-500' : 'border-dark-500'}`}>
                        {answers[q.id] === opt && <div className="w-2.5 h-2.5 rounded-full bg-primary-500" />}
                      </div>
                      {opt}
                    </label>
                  ));
              })()}
            </div>
          </Card>
        ))}
      </div>

      {/* Action Footer */}
      <div className="fixed bottom-0 left-64 right-0 p-4 bg-dark-900/90 backdrop-blur border-t border-dark-700 flex justify-end gap-4">
        <div className="hidden md:flex items-center gap-2 mr-auto text-dark-500 text-sm">
          <HiExclamation className="w-5 h-5" />
          Auto-submits when timer hits zero
        </div>
        <Button variant="outline" onClick={() => navigate(-1)}>Exit Quiz</Button>
        <Button onClick={handleSubmit} loading={submitting}>Submit Quiz</Button>
      </div>
    </div>
  );
};

export default QuizTaking;
