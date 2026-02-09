import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../components/common/Card';
import Table from '../../components/common/Table';
import Badge from '../../components/common/Badge';
import { HiAcademicCap, HiClock, HiCheckCircle } from 'react-icons/hi';
import quizService from '../../services/quizService';
import toast from 'react-hot-toast';

const StudentQuizzes = () => {
  const [results, setResults] = useState([]);
  const [availableQuizzes, setAvailableQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resultsData, availableData] = await Promise.all([
          quizService.getMyResults(),
          quizService.getAvailableQuizzes()
        ]);
        setResults(resultsData);
        
        // Filter out quizzes where max attempts have been exhausted
        const quizzesWithRemainingAttempts = availableData.filter(quiz => {
          const attemptsForThisQuiz = resultsData.filter(r => r.quizId === quiz.id).length;
          return attemptsForThisQuiz < (quiz.maxAttempts || 1);
        });
        setAvailableQuizzes(quizzesWithRemainingAttempts);
      } catch (err) {
        toast.error('Failed to load quiz data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Assessments & Quizzes</h1>
        <p className="text-dark-400">View available tests and track your performance</p>
      </div>

      {/* Available Quizzes */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <HiClock className="text-primary-400" />
          Pending Quizzes
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {availableQuizzes.length === 0 && !loading ? (
            <p className="text-dark-500 italic">No pending quizzes at the moment.</p>
          ) : availableQuizzes.map(quiz => (
            <Card key={quiz.id} className="p-5 hover:border-primary-500/50 transition-all">
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-primary-500/10 rounded-lg text-primary-400">
                  <HiAcademicCap className="w-6 h-6" />
                </div>
                <Badge variant="primary">{quiz.durationMinutes} min</Badge>
              </div>
              <h3 className="font-bold text-white mb-1">{quiz.title}</h3>
              <p className="text-xs text-dark-500 mb-4">{quiz.courseTitle}</p>
              <button 
                className="w-full btn btn-primary text-sm py-2"
                onClick={() => navigate(`/student/quizzes/take/${quiz.id}`)}
              >
                Start Attempt
              </button>
            </Card>
          ))}
        </div>
      </section>

      {/* Recent Results */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <HiCheckCircle className="text-secondary-400" />
          Your Performance History
        </h2>
        <Card>
          <Table>
            <Table.Head>
              <Table.Row>
                <Table.Header>Quiz</Table.Header>
                <Table.Header>Course</Table.Header>
                <Table.Header>Score</Table.Header>
                <Table.Header>Date</Table.Header>
                <Table.Header>Status</Table.Header>
              </Table.Row>
            </Table.Head>
            <Table.Body>
              {loading ? (
                <Table.Row><Table.Cell colSpan={5} className="text-center py-8"><div className="spinner w-8 h-8 mx-auto"></div></Table.Cell></Table.Row>
              ) : results.length === 0 ? (
                <Table.Row><Table.Cell colSpan={5} className="text-center py-8 text-dark-400">No results found</Table.Cell></Table.Row>
              ) : (
                results.map((res) => (
                  <Table.Row key={res.id}>
                    <Table.Cell className="font-medium text-white">{res.quizTitle}</Table.Cell>
                    <Table.Cell>{res.courseTitle}</Table.Cell>
                    <Table.Cell>
                      <span className={`font-bold ${(res.score / res.totalMarks * 100) >= 40 ? 'text-secondary-400' : 'text-red-400'}`}>
                        {Math.round((res.score / res.totalMarks) * 100)}%
                      </span>
                    </Table.Cell>
                    <Table.Cell>{new Date(res.completedAt).toLocaleDateString()}</Table.Cell>
                    <Table.Cell>
                      <Badge 
                        variant={res.passed ? 'success' : 'danger'}
                        className="cursor-pointer hover:opacity-80"
                        onClick={() => navigate(`/student/quizzes/result/${res.id}`)}
                      >
                        {res.passed ? 'Passed' : 'Failed'}
                      </Badge>
                    </Table.Cell>
                  </Table.Row>
                ))
              )}
            </Table.Body>
          </Table>
        </Card>
      </section>
    </div>
  );
};

export default StudentQuizzes;
