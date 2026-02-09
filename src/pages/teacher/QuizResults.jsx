import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Card from '../../components/common/Card';
import Table from '../../components/common/Table';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';
import Button from '../../components/common/Button';
import quizService from '../../services/quizService';
import { HiArrowLeft, HiEye, HiCheckCircle, HiXCircle } from 'react-icons/hi';
import toast from 'react-hot-toast';

const TeacherQuizResults = () => {
    const { quizId } = useParams();
    const navigate = useNavigate();
    const [results, setResults] = useState([]);
    const [quiz, setQuiz] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, [quizId]);

    const fetchData = async () => {
        try {
            const [quizData, resultsData] = await Promise.all([
                quizService.getQuiz(quizId),
                quizService.getQuizResults(quizId)
            ]);
            setQuiz(quizData);
            setResults(resultsData);
        } catch (err) {
            toast.error('Failed to load results');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <Loader />;

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex items-center gap-4">
                <button 
                    onClick={() => navigate('/teacher/quizzes')}
                    className="p-2 text-dark-400 hover:text-white hover:bg-dark-800 rounded-lg"
                >
                    <HiArrowLeft className="w-6 h-6" />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-white">Submissions: {quiz?.title}</h1>
                    <p className="text-dark-400">Review student performance and attempts</p>
                </div>
            </div>

            <Card>
                <Table>
                    <Table.Head>
                        <Table.Row>
                            <Table.Header>Student</Table.Header>
                            <Table.Header>Score</Table.Header>
                            <Table.Header>Percentage</Table.Header>
                            <Table.Header>Status</Table.Header>
                            <Table.Header>Date</Table.Header>
                            <Table.Header>Actions</Table.Header>
                        </Table.Row>
                    </Table.Head>
                    <Table.Body>
                        {results.length === 0 ? (
                            <Table.Row>
                                <Table.Cell colSpan={6} className="text-center py-12 text-dark-500 italic">
                                    No submissions yet for this quiz.
                                </Table.Cell>
                            </Table.Row>
                        ) : (
                            results.map((res) => (
                                <Table.Row key={res.id}>
                                    <Table.Cell className="text-white font-medium">
                                        {res.studentName || `Student ID: ${res.studentId}`}
                                    </Table.Cell>
                                    <Table.Cell>
                                        <span className="text-white">{res.score}</span>
                                        <span className="text-dark-500"> / {res.totalMarks}</span>
                                    </Table.Cell>
                                    <Table.Cell>
                                        <div className="flex items-center gap-2">
                                            <div className="w-16 h-1.5 bg-dark-700 rounded-full overflow-hidden">
                                                <div 
                                                    className={`h-full rounded-full ${res.passed ? 'bg-secondary-500' : 'bg-red-500'}`}
                                                    style={{ width: `${(res.score/res.totalMarks)*100}%` }}
                                                />
                                            </div>
                                            <span className="text-xs font-bold text-dark-300">
                                                {Math.round((res.score/res.totalMarks)*100)}%
                                            </span>
                                        </div>
                                    </Table.Cell>
                                    <Table.Cell>
                                        <Badge variant={res.passed ? 'success' : 'danger'}>
                                            {res.passed ? 'PASSED' : 'FAILED'}
                                        </Badge>
                                    </Table.Cell>
                                    <Table.Cell className="text-dark-400">
                                        {new Date(res.completedAt).toLocaleDateString()}
                                    </Table.Cell>
                                    <Table.Cell>
                                        <button 
                                            className="p-2 text-dark-400 hover:text-primary-400 hover:bg-dark-700 rounded-lg transition-colors"
                                            title="View Details"
                                        >
                                            <HiEye className="w-5 h-5" />
                                        </button>
                                    </Table.Cell>
                                </Table.Row>
                            ))
                        )}
                    </Table.Body>
                </Table>
            </Card>
        </div>
    );
};

export default TeacherQuizResults;
