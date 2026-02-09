import api from './api';

const enrollmentService = {
  enroll: async (courseId) => {
    const response = await api.post('/enrollments', { courseId });
    return response.data;
  },

  getMyEnrollments: async () => {
    const response = await api.get('/enrollments/my');
    return response.data;
  },

  getCourseStudents: async (courseId) => {
    const response = await api.get(`/enrollments/course/${courseId}/students`);
    return response.data;
  },

  checkEnrollment: async (courseId) => {
    const response = await api.get(`/enrollments/check/${courseId}`);
    return response.data;
  },

  updateProgress: async (courseId, progress) => {
    const response = await api.put('/enrollments/progress', { courseId, progress });
    return response.data;
  },

  dropCourse: async (courseId) => {
    const response = await api.post(`/enrollments/drop/${courseId}`);
    return response.data;
  },
};

export default enrollmentService;
