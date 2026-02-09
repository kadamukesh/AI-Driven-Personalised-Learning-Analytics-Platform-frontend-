import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Table from '../../components/common/Table';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import quizService from '../../services/quizService';
import courseService from '../../services/courseService';
import { HiPlus, HiPencil, HiTrash, HiQuestionMarkCircle } from 'react-icons/hi';
import toast from 'react-hot-toast';

const TeacherQuizzes = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentQuiz, setCurrentQuiz] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    durationMinutes: 30,
    totalMarks: 100,
    passingMarks: 40,
    maxAttempts: 3,
    courseId: '',
    published: false,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    // Fetch quizzes
    try {
      const quizzesData = await quizService.getTeacherQuizzes();
      setQuizzes(quizzesData);
    } catch (err) {
      console.error('Failed to fetch quizzes:', err);
      toast.error('Failed to load quizzes');
    }

    // Fetch courses independently
    try {
      const coursesData = await courseService.getMyCourses();
      setCourses(coursesData);
    } catch (err) {
      console.error('Failed to fetch courses:', err);
      toast.error('Failed to load courses');
    }
    
    setLoading(false);
  };

  const handleOpenModal = (quiz = null) => {
    if (quiz) {
      setCurrentQuiz(quiz);
      setFormData({
        title: quiz.title,
        durationMinutes: quiz.durationMinutes,
        totalMarks: quiz.totalMarks,
        passingMarks: quiz.passingMarks,
        maxAttempts: quiz.maxAttempts || 1,
        courseId: quiz.courseId,
        published: quiz.published,
      });
    } else {
      setCurrentQuiz(null);
      setFormData({
        title: '',
        durationMinutes: 30,
        totalMarks: 100,
        passingMarks: 40,
        maxAttempts: 3,
        courseId: courses[0]?.id || '',
        published: false,
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        title: formData.title,
        courseId: Number(formData.courseId),
        durationMinutes: Number(formData.durationMinutes),
        totalMarks: Number(formData.totalMarks),
        passingMarks: Number(formData.passingMarks),
        maxAttempts: Number(formData.maxAttempts),
        published: formData.published,
      };

      if (currentQuiz) {
        await quizService.updateQuiz(currentQuiz.id, payload);
        toast.success('Quiz updated');
      } else {
        await quizService.createQuiz(payload);
        toast.success('Quiz created');
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error('Action failed');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this quiz?')) {
      try {
        await quizService.deleteQuiz(id);
        toast.success('Quiz deleted');
        fetchData();
      } catch (err) {
        toast.error('Delete failed');
      }
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Quizzes</h1>
          <p className="text-dark-400">Create tests and assessments</p>
        </div>
        <Button onClick={() => handleOpenModal()} className="flex items-center gap-2">
          <HiPlus className="w-5 h-5" />
          Create Quiz
        </Button>
      </div>

      <Card>
        <Table>
          <Table.Head>
            <Table.Row>
              <Table.Header>Quiz Title</Table.Header>
              <Table.Header>Course</Table.Header>
              <Table.Header>Duration</Table.Header>
              <Table.Header>Status</Table.Header>
              <Table.Header>Actions</Table.Header>
            </Table.Row>
          </Table.Head>
          <Table.Body>
            {loading ? (
              <Table.Row><Table.Cell colSpan={5} className="text-center py-8"><div className="spinner w-8 h-8 mx-auto"></div></Table.Cell></Table.Row>
            ) : quizzes.length === 0 ? (
              <Table.Row><Table.Cell colSpan={5} className="text-center py-8 text-dark-400">No quizzes found</Table.Cell></Table.Row>
            ) : (
              quizzes.map((quiz) => (
                <Table.Row key={quiz.id}>
                  <Table.Cell className="font-medium text-white">{quiz.title}</Table.Cell>
                  <Table.Cell>{quiz.courseTitle}</Table.Cell>
                  <Table.Cell>{quiz.durationMinutes} mins</Table.Cell>
                  <Table.Cell>
                    <Badge variant={quiz.published ? 'success' : 'warning'}>{quiz.published ? 'Live' : 'Draft'}</Badge>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => navigate(`/teacher/quizzes/${quiz.id}/questions`)}
                        className="p-2 text-dark-400 hover:text-primary-400 hover:bg-dark-700 rounded-lg"
                        title="Manage Questions"
                      >
                        <HiQuestionMarkCircle className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => navigate(`/teacher/quizzes/${quiz.id}/results`)}
                        className="p-2 text-dark-400 hover:text-secondary-400 hover:bg-dark-700 rounded-lg"
                        title="View Submissions"
                      >
                        <HiPlus className="w-5 h-5 rotate-45" /> {/* Just using an icon for results for now */}
                      </button>
                      <button onClick={() => handleOpenModal(quiz)} className="p-2 text-dark-400 hover:text-primary-400 hover:bg-dark-700 rounded-lg"><HiPencil className="w-5 h-5" /></button>
                      <button onClick={() => handleDelete(quiz.id)} className="p-2 text-dark-400 hover:text-red-400 hover:bg-dark-700 rounded-lg"><HiTrash className="w-5 h-5" /></button>
                    </div>
                  </Table.Cell>
                </Table.Row>
              ))
            )}
          </Table.Body>
        </Table>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={currentQuiz ? 'Edit Quiz' : 'New Quiz'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Quiz Title" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} required />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Course</label>
              <select className="input" value={formData.courseId} onChange={(e) => setFormData({...formData, courseId: e.target.value})} required>
                {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
            </div>
            <Input label="Duration (minutes)" type="number" value={formData.durationMinutes} onChange={(e) => setFormData({...formData, durationMinutes: e.target.value})} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Total Marks" type="number" value={formData.totalMarks} onChange={(e) => setFormData({...formData, totalMarks: e.target.value})} required />
            <Input label="Passing Marks" type="number" value={formData.passingMarks} onChange={(e) => setFormData({...formData, passingMarks: e.target.value})} required />
          </div>
          <Input label="Max Attempts" type="number" min="1" value={formData.maxAttempts} onChange={(e) => setFormData({...formData, maxAttempts: e.target.value})} required />
          
          <div className="flex items-center gap-2 pt-2">
            <input 
              type="checkbox" 
              id="published" 
              checked={formData.published} 
              onChange={(e) => setFormData({...formData, published: e.target.checked})}
              className="w-4 h-4 rounded border-dark-600 bg-dark-700 text-primary-500 focus:ring-primary-500"
            />
            <label htmlFor="published" className="text-sm text-white font-medium cursor-pointer">
              Publish Quiz (make visible to students)
            </label>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Quiz</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default TeacherQuizzes;
