import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import Loader from '../../components/common/Loader';
import questionService from '../../services/questionService';
import quizService from '../../services/quizService';
import { HiPlus, HiPencil, HiTrash, HiArrowLeft, HiX } from 'react-icons/hi';
import toast from 'react-hot-toast';

const QuestionManager = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [correctIndex, setCorrectIndex] = useState(-1);
  const [formData, setFormData] = useState({
    questionText: '',
    questionType: 'MULTIPLE_CHOICE',
    options: ['', '', '', ''],
    correctAnswer: '',
    explanation: '',
    marks: 1,
    topicTag: ''
  });

  useEffect(() => {
    fetchData();
  }, [quizId]);

  const fetchData = async () => {
    try {
      const [quizData, questionsData] = await Promise.all([
        quizService.getQuiz(quizId),
        questionService.getQuestionsByQuiz(quizId)
      ]);
      setQuiz(quizData);
      setQuestions(questionsData.sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0)));
    } catch (err) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (question = null) => {
    if (question) {
      setCurrentQuestion(question);
      let opts = [];
      try {
          opts = typeof question.options === 'string' ? JSON.parse(question.options) : (question.options || ['', '', '', '']);
      } catch (e) {
          opts = ['', '', '', ''];
      }
      
      setFormData({
        questionText: question.questionText,
        questionType: question.questionType,
        options: opts,
        correctAnswer: question.correctAnswer,
        explanation: question.explanation || '',
        marks: question.marks || 1,
        topicTag: question.topicTag || ''
      });
      
      setCorrectIndex(opts.indexOf(question.correctAnswer));
    } else {
      setCurrentQuestion(null);
      setFormData({
        questionText: '',
        questionType: 'MULTIPLE_CHOICE',
        options: ['', '', '', ''],
        correctAnswer: '',
        explanation: '',
        marks: 1,
        topicTag: ''
      });
      setCorrectIndex(-1);
    }
    setIsModalOpen(true);
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    
    const newFormData = { ...formData, options: newOptions };
    
    // If this was the correct answer, update correctAnswer text to match new text
    if (index === correctIndex) {
      newFormData.correctAnswer = value;
    }
    
    setFormData(newFormData);
  };

  const addOption = () => {
    setFormData({ ...formData, options: [...formData.options, ''] });
  };

  const removeOption = (index) => {
    const newOptions = formData.options.filter((_, i) => i !== index);
    const newFormData = { ...formData, options: newOptions };
    
    if (index === correctIndex) {
      setCorrectIndex(-1);
      newFormData.correctAnswer = '';
    } else if (index < correctIndex) {
      setCorrectIndex(correctIndex - 1);
    }
    
    setFormData(newFormData);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    const filteredOptions = formData.options.filter(opt => opt.trim() !== '');
    if (formData.questionType === 'MULTIPLE_CHOICE') {
        if (filteredOptions.length < 2) {
            toast.error('Please provide at least 2 options');
            return;
        }
        if (correctIndex === -1 || !formData.correctAnswer.trim()) {
            toast.error('Please select a correct answer');
            return;
        }
    }

    try {
      const payload = {
        ...formData,
        options: formData.questionType === 'MULTIPLE_CHOICE' ? filteredOptions : formData.options,
        quizId: parseInt(quizId),
        orderIndex: currentQuestion ? currentQuestion.orderIndex : questions.length
      };

      if (currentQuestion) {
        await questionService.updateQuestion(currentQuestion.id, payload);
        toast.success('Question updated');
      } else {
        await questionService.createQuestion(payload);
        toast.success('Question added');
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Error saving question';
      toast.error(errorMsg);
      console.error('Save error:', err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this question?')) {
      try {
        await questionService.deleteQuestion(id);
        toast.success('Question deleted');
        fetchData();
      } catch (err) {
        toast.error('Delete failed');
      }
    }
  };

  if (loading) return <Loader className="min-h-[400px]" />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/teacher/quizzes')}
            className="p-2 text-dark-400 hover:text-white hover:bg-dark-800 rounded-lg"
          >
            <HiArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-white">{quiz?.title} - Questions</h1>
            <p className="text-dark-400">Total Marks: {quiz?.totalMarks} | {questions.length} Questions</p>
          </div>
        </div>
        <Button onClick={() => handleOpenModal()} className="flex items-center gap-2">
          <HiPlus className="w-5 h-5" />
          Add Question
        </Button>
      </div>

      <div className="space-y-4">
        {questions.length === 0 ? (
          <Card className="p-12 text-center text-dark-400 border-dashed">
            No questions yet. Add some to build your quiz!
          </Card>
        ) : (
          questions.map((q, index) => (
            <Card key={q.id} className="p-6">
              <div className="flex justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center text-white font-bold">
                      {index + 1}
                    </span>
                    <span className="text-sm font-medium text-primary-400 bg-primary-400/10 px-2 py-0.5 rounded">
                      {q.questionType}
                    </span>
                    <span className="text-sm text-dark-500">{q.marks} Marks</span>
                  </div>
                  <p className="text-lg text-white font-medium mb-4">{q.questionText}</p>
                  
                  {/* Options Preview */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-4">
                    {(() => {
                        let opts = [];
                        try {
                            opts = typeof q.options === 'string' ? JSON.parse(q.options) : (q.options || []);
                        } catch (e) { opts = []; }
                        return opts.map((opt, i) => (
                          <div key={i} className={`p-2 rounded border ${opt === q.correctAnswer ? 'border-secondary-500 bg-secondary-500/10 text-secondary-400' : 'border-dark-700 text-dark-400'}`}>
                            {opt}
                          </div>
                        ));
                    })()}
                  </div>
                </div>

                <div className="flex gap-2 h-fit">
                  <button onClick={() => handleOpenModal(q)} className="p-2 text-dark-400 hover:text-primary-400 transition-colors"><HiPencil className="w-5 h-5" /></button>
                  <button onClick={() => handleDelete(q.id)} className="p-2 text-dark-400 hover:text-red-400 transition-colors"><HiTrash className="w-5 h-5" /></button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={currentQuestion ? 'Edit Question' : 'Add Question'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input 
            label="Question Text" 
            as="textarea"
            className="min-h-[100px]"
            value={formData.questionText} 
            onChange={(e) => setFormData({...formData, questionText: e.target.value})} 
            required 
          />
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Type</label>
              <select className="input" value={formData.questionType} onChange={(e) => setFormData({...formData, questionType: e.target.value})}>
                <option value="MULTIPLE_CHOICE">Multiple Choice</option>
                <option value="TRUE_FALSE">True / False</option>
                <option value="SHORT_ANSWER">Short Answer</option>
              </select>
            </div>
            <Input label="Marks" type="number" value={formData.marks} onChange={(e) => setFormData({...formData, marks: parseInt(e.target.value)})} required />
          </div>

          {formData.questionType === 'MULTIPLE_CHOICE' && (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="label">Options</label>
                <span className="text-xs text-dark-500">Select the radio button for the correct answer</span>
              </div>
              {formData.options.map((opt, i) => (
                <div key={i} className="flex gap-2">
                  <div className={`flex-1 flex items-center gap-2 group`}>
                    <input 
                      type="radio" 
                      name="correct-choice" 
                      checked={correctIndex === i} 
                      onChange={() => {
                        setCorrectIndex(i);
                        setFormData({...formData, correctAnswer: opt});
                      }}
                      disabled={!opt.trim()}
                      className="w-4 h-4 text-primary-600 bg-dark-700 border-dark-600 focus:ring-primary-500"
                    />
                    <Input 
                      placeholder={`Option ${i+1}`}
                      className="flex-1"
                      value={opt} 
                      onChange={(e) => handleOptionChange(i, e.target.value)} 
                    />
                  </div>
                  <button type="button" onClick={() => removeOption(i)} className="p-2 text-dark-500 hover:text-red-500"><HiX className="w-4 h-4" /></button>
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={addOption} className="mt-2 text-xs">Add Option</Button>
            </div>
          )}

          {formData.questionType === 'TRUE_FALSE' && (
             <div className="space-y-2">
                <label className="label">Correct Answer</label>
                <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="tf" value="True" checked={formData.correctAnswer === 'True'} onChange={(e) => setFormData({...formData, correctAnswer: e.target.value})} />
                        <span className="text-white">True</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="tf" value="False" checked={formData.correctAnswer === 'False'} onChange={(e) => setFormData({...formData, correctAnswer: e.target.value})} />
                        <span className="text-white">False</span>
                    </label>
                </div>
             </div>
          )}

          {formData.questionType === 'SHORT_ANSWER' && (
            <Input label="Correct Answer Key" value={formData.correctAnswer} onChange={(e) => setFormData({...formData, correctAnswer: e.target.value})} required placeholder="Enter the exact correct answer" />
          )}

          <Input label="Explanation (Optional)" as="textarea" value={formData.explanation} onChange={(e) => setFormData({...formData, explanation: e.target.value})} placeholder="Why is this the correct answer?" />

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Question</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default QuestionManager;
