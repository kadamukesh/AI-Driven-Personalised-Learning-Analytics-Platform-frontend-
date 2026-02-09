import api from './api';

const analyticsService = {
  getPlatformAnalytics: async () => {
    const response = await api.get('/analytics/platform');
    return response.data;
  },

  getCourseAnalytics: async (courseId) => {
    const response = await api.get(`/analytics/course/${courseId}`);
    return response.data;
  },

  getStudentAnalytics: async (studentId, courseId) => {
    const response = await api.get(`/analytics/student/${studentId}/course/${courseId}`);
    return response.data;
  },

  getMyAnalytics: async (courseId) => {
    const response = await api.get(`/analytics/my/course/${courseId}`);
    return response.data;
  },

  getRecommendations: async () => {
    const response = await api.get('/analytics/recommendations');
    return response.data;
  },

  updateMyAnalytics: async (courseId) => {
    const response = await api.post(`/analytics/update/${courseId}`);
    return response.data;
  },

  // Teacher: Get analytics for all students in the teacher's courses
  getTeacherStudentAnalytics: async () => {
    const response = await api.get('/analytics/teacher/students');
    return response.data;
  },

  // Student: Get analytics for all enrolled courses with recommendations
  getMyAllCoursesAnalytics: async () => {
    const response = await api.get('/analytics/my/courses');
    return response.data;
  },
};

export default analyticsService;
