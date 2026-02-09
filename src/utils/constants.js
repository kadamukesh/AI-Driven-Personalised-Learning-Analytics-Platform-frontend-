export const API_BASE_URL = 'http://localhost:8080/api';

export const ROLES = {
  ADMIN: 'ADMIN',
  TEACHER: 'TEACHER',
  STUDENT: 'STUDENT',
};

export const ROUTES = {
  // Auth
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  
  // Admin
  ADMIN_DASHBOARD: '/admin',
  ADMIN_USERS: '/admin/users',
  ADMIN_COURSES: '/admin/courses',
  ADMIN_ANALYTICS: '/admin/analytics',
  ADMIN_SETTINGS: '/admin/settings',
  
  // Teacher
  TEACHER_DASHBOARD: '/teacher',
  TEACHER_COURSES: '/teacher/courses',
  TEACHER_COURSE_DETAIL: '/teacher/courses/:id',
  TEACHER_ASSIGNMENTS: '/teacher/assignments',
  TEACHER_QUIZZES: '/teacher/quizzes',
  TEACHER_STUDENTS: '/teacher/students',
  TEACHER_ANALYTICS: '/teacher/analytics',
  
  // Student
  STUDENT_DASHBOARD: '/student',
  STUDENT_EXPLORE: '/student/explore',
  STUDENT_MY_COURSES: '/student/my-courses',
  STUDENT_COURSE_VIEW: '/student/courses/:id',
  STUDENT_ASSIGNMENTS: '/student/assignments',
  STUDENT_QUIZZES: '/student/quizzes',
  STUDENT_ANALYTICS: '/student/analytics',
  STUDENT_RECOMMENDATIONS: '/student/recommendations',
};

export const DIFFICULTY_LEVELS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'];

export const QUESTION_TYPES = [
  { value: 'MULTIPLE_CHOICE', label: 'Multiple Choice' },
  { value: 'TRUE_FALSE', label: 'True/False' },
  { value: 'SHORT_ANSWER', label: 'Short Answer' },
  { value: 'MULTIPLE_SELECT', label: 'Multiple Select' },
];
