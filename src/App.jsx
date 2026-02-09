import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { Toaster } from 'react-hot-toast';
import PrivateRoute from './routes/PrivateRoute';

// Layouts
import AuthLayout from './layouts/AuthLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import UserManagement from './pages/admin/Users';
import AdminCourses from './pages/admin/Courses';
import AdminSettings from './pages/admin/Settings';
import AdminAnalytics from './pages/admin/Analytics';

// Teacher Pages
import TeacherDashboard from './pages/teacher/Dashboard';
import TeacherCourses from './pages/teacher/Courses';
import TeacherAssignments from './pages/teacher/Assignments';
import TeacherQuizzes from './pages/teacher/Quizzes';
import TeacherStudents from './pages/teacher/Students';
import TeacherAnalytics from './pages/teacher/Analytics';
import TeacherCourseContent from './pages/teacher/CourseContent';
import CourseContentManager from './pages/teacher/CourseContentManager';
import QuestionManager from './pages/teacher/QuestionManager';
import TeacherQuizResults from './pages/teacher/QuizResults';

// Student Pages
import StudentDashboard from './pages/student/Dashboard';
import ExploreCourses from './pages/student/ExploreCourses';
import StudentAnalytics from './pages/student/StudentAnalytics';
import CoursePlayer from './pages/student/CoursePlayer';
import QuizTaking from './pages/student/QuizTaking';
import StudentQuizzes from './pages/student/MyQuizzes';
import StudentAssignments from './pages/student/MyAssignments';
import AssignmentView from './pages/student/AssignmentView';
import MyCourses from './pages/student/MyCourses';
import StudentQuizResult from './pages/student/QuizResult';
import StudentRecommendations from './pages/student/Recommendations';

import './index.css';

// Replace with your actual Google Client ID
const GOOGLE_CLIENT_ID = "250907932405-gp1s5q8jqssd06ka7icld49ujivfmt76.apps.googleusercontent.com";

function App() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <AuthProvider>
        <Toaster 
          position="top-right"
          toastOptions={{
            style: {
              background: '#1e293b',
              color: '#fff',
              border: '1px solid #334155',
            },
          }}
        />
        <Router>
          <Routes>
            {/* Public Routes - Auth */}
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Route>

            {/* Admin Routes */}
            <Route
              element={
                <PrivateRoute roles={['ADMIN']}>
                  <DashboardLayout />
                </PrivateRoute>
              }
            >
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<UserManagement />} />
              <Route path="/admin/courses" element={<AdminCourses />} />
              <Route path="/admin/analytics" element={<AdminAnalytics />} />
              <Route path="/admin/settings" element={<AdminSettings />} />
            </Route>

            {/* Teacher Routes */}
            <Route
              element={
                <PrivateRoute roles={['TEACHER']}>
                  <DashboardLayout />
                </PrivateRoute>
              }
            >
              <Route path="/teacher" element={<TeacherDashboard />} />
              <Route path="/teacher/courses" element={<TeacherCourses />} />
              <Route path="/teacher/content" element={<TeacherCourseContent />} />
              <Route path="/teacher/content/:courseId" element={<CourseContentManager />} />
              <Route path="/teacher/assignments" element={<TeacherAssignments />} />
              <Route path="/teacher/quizzes" element={<TeacherQuizzes />} />
              <Route path="/teacher/quizzes/:quizId/questions" element={<QuestionManager />} />
              <Route path="/teacher/quizzes/:quizId/results" element={<TeacherQuizResults />} />
              <Route path="/teacher/students" element={<TeacherStudents />} />
              <Route path="/teacher/analytics" element={<TeacherAnalytics />} />
            </Route>

            {/* Student Routes */}
            <Route
              element={
                <PrivateRoute roles={['STUDENT']}>
                  <DashboardLayout />
                </PrivateRoute>
              }
            >
              <Route path="/student" element={<StudentDashboard />} />
              <Route path="/student/explore" element={<ExploreCourses />} />
              <Route path="/student/courses/:id" element={<CoursePlayer />} />
              <Route path="/student/quizzes" element={<StudentQuizzes />} />
              <Route path="/student/quizzes/take/:quizId" element={<QuizTaking />} />
              <Route path="/student/quizzes/result/:resultId" element={<StudentQuizResult />} />
              <Route path="/student/my-courses" element={<MyCourses />} />
              <Route path="/student/assignments" element={<StudentAssignments />} />
              <Route path="/student/assignments/:id" element={<AssignmentView />} />
              <Route path="/student/analytics" element={<StudentAnalytics />} />
              <Route path="/student/recommendations" element={<StudentRecommendations />} />
            </Route>

            {/* Default Redirect */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
