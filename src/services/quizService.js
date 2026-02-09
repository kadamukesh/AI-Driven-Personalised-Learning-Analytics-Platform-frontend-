import api from './api';

const quizService = {
  getQuizzesByCourse: async (courseId) => {
    const response = await api.get(`/quizzes/course/${courseId}`);
    return response.data;
  },

  getAvailableQuizzes: async (courseId) => {
    const url = courseId ? `/quizzes/available?courseId=${courseId}` : '/quizzes/available';
    const response = await api.get(url);
    return response.data;
  },

  // Teacher: Get all quizzes created by the teacher
  getTeacherQuizzes: async () => {
    const response = await api.get('/quizzes/teacher');
    return response.data;
  },

  getQuiz: async (id) => {
    const response = await api.get(`/quizzes/${id}`);
    return response.data;
  },

  startQuiz: async (quizId) => {
    const response = await api.get(`/quizzes/${quizId}/start`);
    return response.data;
  },

  createQuiz: async (quizData) => {
    const response = await api.post('/quizzes', quizData);
    return response.data;
  },

  updateQuiz: async (id, quizData) => {
    const response = await api.put(`/quizzes/${id}`, quizData);
    return response.data;
  },

  deleteQuiz: async (id) => {
    const response = await api.delete(`/quizzes/${id}`);
    return response.data;
  },

  submitQuiz: async (quizId, submissionData) => {
    const response = await api.post(`/quizzes/${quizId}/submit`, submissionData);
    return response.data;
  },

  getQuizResults: async (quizId) => {
    const response = await api.get(`/quizzes/${quizId}/results`);
    return response.data;
  },

  getMyBestResult: async (quizId) => {
    const response = await api.get(`/quizzes/${quizId}/my-best-result`);
    return response.data;
  },

  getMyResults: async () => {
    const response = await api.get('/quizzes/my-history');
    return response.data;
  },
};

export default quizService;
