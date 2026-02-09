import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';
import quizService from '../../services/quizService';
import { HiCheckCircle, HiXCircle, HiClock, HiArrowLeft, HiRefresh } from 'react-icons/hi';
import toast from 'react-hot-toast';

const StudentQuizResult = () => {
  const { resultId } = useParams();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResult();
  }, [resultId]);

  const fetchResult = async () => {
    try {
      // Note: We might need a specific endpoint to get a single result by resultId
      // For now, let's assume getMyResults and find the matching one, or if there's an API for it
      // Let's check quizService.getMyResults
      const results = await quizService.getMyResults();
      const found = results.find(r => r.id === parseInt(resultId));
      if (found) {
        setResult(found);
      } else {
        toast.error('Result not found');
      }
    } catch (err) {
      toast.error('Failed to load result');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    if (!seconds) return '0s';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  };

  if (loading) return <Loader className="min-h-[400px]" />;
  if (!result) return <div className="text-center py-12 text-dark-400">Result not found</div>;

  const percentage = Math.round((result.score / result.totalMarks) * 100);

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fade-in py-8">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/student/quizzes')} className="p-2 text-dark-400 hover:text-white hover:bg-dark-800 rounded-lg">
          <HiArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-2xl font-bold text-white">Quiz Result</h1>
      </div>

      <Card className="p-8 text-center overflow-hidden relative">
        {/* Background Decoration */}
        <div className={`absolute top-0 left-0 w-full h-2 ${result.passed ? 'bg-secondary-500' : 'bg-red-500'}`} />
        
        <div className="mb-6">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-dark-800 border-4 border-dark-700 relative mb-4">
            <span className={`text-3xl font-bold ${result.passed ? 'text-secondary-400' : 'text-red-400'}`}>
              {percentage}%
            </span>
            {/* Simple circular progress simulation */}
            <svg className="absolute inset-0 w-full h-full -rotate-90">
               <circle 
                  cx="48" cy="48" r="44" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="4" 
                  className={result.passed ? 'text-secondary-500/20' : 'text-red-500/20'}
               />
               <circle 
                  cx="48" cy="48" r="44" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="4" 
                  strokeDasharray={`${2 * Math.PI * 44}`}
                  strokeDashoffset={`${2 * Math.PI * 44 * (1 - percentage/100)}`}
                  className={result.passed ? 'text-secondary-500' : 'text-red-500'}
                  strokeLinecap="round"
               />
            </svg>
          </div>
          
          <h2 className="text-3xl font-bold text-white mb-2">
            {result.passed ? 'Congratulations!' : 'Keep Practicing!'}
          </h2>
          <p className="text-dark-400">
            You {result.passed ? 'passed' : 'failed'} the <strong>{result.quizTitle}</strong> quiz.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="p-4 bg-dark-800 rounded-2xl">
            <p className="text-xs text-dark-500 uppercase font-bold mb-1">Score</p>
            <p className="text-xl font-bold text-white">{result.score}/{result.totalMarks}</p>
          </div>
          <div className="p-4 bg-dark-800 rounded-2xl">
            <p className="text-xs text-dark-500 uppercase font-bold mb-1">Status</p>
            <Badge variant={result.passed ? 'success' : 'danger'}>{result.passed ? 'Passed' : 'Failed'}</Badge>
          </div>
          <div className="p-4 bg-dark-800 rounded-2xl">
            <p className="text-xs text-dark-500 uppercase font-bold mb-1">Time</p>
            <div className="flex items-center justify-center gap-1 text-white font-bold">
              <HiClock className="text-dark-400" />
              {formatTime(result.timeTaken)}
            </div>
          </div>
          <div className="p-4 bg-dark-800 rounded-2xl">
            <p className="text-xs text-dark-500 uppercase font-bold mb-1">Attempt</p>
            <p className="text-xl font-bold text-white">#{result.attemptNumber || 1}</p>
          </div>
        </div>

        <div className="space-y-3 text-left">
           <div className="flex justify-between items-center p-3 rounded-lg bg-dark-800/50">
             <div className="flex items-center gap-2 text-dark-300">
               <HiCheckCircle className="text-secondary-500" />
               Correct Answers
             </div>
             <span className="font-bold text-white">{result.correctAnswers}</span>
           </div>
           <div className="flex justify-between items-center p-3 rounded-lg bg-dark-800/50">
             <div className="flex items-center gap-2 text-dark-300">
               <HiXCircle className="text-red-500" />
               Wrong Answers
             </div>
             <span className="font-bold text-white">{result.wrongAnswers}</span>
           </div>
        </div>

        <div className="flex gap-4 mt-10">
          <Button variant="outline" className="flex-1" onClick={() => navigate('/student/quizzes')}>
            Back to Quizzes
          </Button>
          <Button className="flex-1 flex items-center justify-center gap-2" onClick={() => navigate(`/student/quizzes/take/${result.quizId}`)}>
            <HiRefresh />
            Try Again
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default StudentQuizResult;
