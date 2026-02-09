import api from './api';

const courseService = {
  getAllCourses: async () => {
    const response = await api.get('/courses');
    return response.data;
  },

  getCourseById: async (id) => {
    const response = await api.get(`/courses/${id}`);
    return response.data;
  },

  getMyCourses: async () => {
    const response = await api.get('/courses/my-courses');
    return response.data;
  },

  searchCourses: async (keyword) => {
    const response = await api.get(`/courses/search?keyword=${keyword}`);
    return response.data;
  },

  getCategories: async () => {
    const response = await api.get('/courses/categories');
    return response.data;
  },

  createCourse: async (courseData) => {
    const response = await api.post('/courses', courseData);
    return response.data;
  },

  updateCourse: async (id, courseData) => {
    const response = await api.put(`/courses/${id}`, courseData);
    return response.data;
  },

  deleteCourse: async (id) => {
    const response = await api.delete(`/courses/${id}`);
    return response.data;
  },

  togglePublish: async (id) => {
    const response = await api.put(`/courses/${id}/toggle-publish`);
    return response.data;
  },
};

export default courseService;
