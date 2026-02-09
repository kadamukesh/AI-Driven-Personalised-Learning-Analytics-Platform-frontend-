import { useState, useEffect } from 'react';
import Card from '../../components/common/Card';
import courseService from '../../services/courseService';
import { useAuth } from '../../context/AuthContext';
import { HiBookOpen, HiUserGroup, HiClipboardList, HiTrendingUp, HiPlus } from 'react-icons/hi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Link } from 'react-router-dom';

const TeacherDashboard = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await courseService.getMyCourses();
        setCourses(data);
      } catch (err) {
        console.error('Failed to fetch courses:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const stats = [
    { label: 'My Courses', value: courses.length, icon: HiBookOpen, color: 'from-primary-500 to-primary-600' },
    { label: 'Total Students', value: courses.reduce((acc, c) => acc + (c.enrollmentCount || 0), 0), icon: HiUserGroup, color: 'from-secondary-500 to-secondary-600' },
    { label: 'Assignments', value: courses.reduce((acc, c) => acc + (c.assignmentCount || 0), 0), icon: HiClipboardList, color: 'from-accent-500 to-accent-600' },
    { label: 'Quizzes', value: courses.reduce((acc, c) => acc + (c.quizCount || 0), 0), icon: HiTrendingUp, color: 'from-purple-500 to-purple-600' },
  ];

  const performanceData = [
    { name: 'Week 1', avgScore: 72 },
    { name: 'Week 2', avgScore: 75 },
    { name: 'Week 3', avgScore: 68 },
    { name: 'Week 4', avgScore: 82 },
    { name: 'Week 5', avgScore: 78 },
    { name: 'Week 6', avgScore: 85 },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner w-12 h-12"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Welcome back, {user?.firstName}!</h1>
          <p className="text-dark-400">Here's what's happening with your courses</p>
        </div>
        <Link to="/teacher/courses" className="btn-primary flex items-center gap-2">
          <HiPlus className="w-5 h-5" />
          New Course
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card key={index} className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-dark-400 text-sm">{stat.label}</p>
                <p className="text-3xl font-bold text-white mt-1">{stat.value}</p>
              </div>
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Performance Chart */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Student Performance Trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#64748b" />
                <YAxis stroke="#64748b" domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1e293b', 
                    border: '1px solid #334155',
                    borderRadius: '8px'
                  }}
                />
                <Line type="monotone" dataKey="avgScore" stroke="#6366f1" strokeWidth={3} dot={{ fill: '#6366f1' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Recent Courses */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-white mb-4">My Courses</h3>
          <div className="space-y-4">
            {courses.length === 0 ? (
              <div className="text-center py-8 text-dark-400">
                <p>No courses yet. Create your first course!</p>
              </div>
            ) : (
              courses.slice(0, 4).map((course) => (
                <div key={course.id} className="flex items-center gap-4 p-3 bg-dark-800/50 rounded-lg hover:bg-dark-800 transition-colors">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white font-bold">
                    {course.title[0]}
                  </div>
                  <div className="flex-1">
                    <p className="text-white font-medium">{course.title}</p>
                    <p className="text-sm text-dark-400">{course.enrollmentCount || 0} students enrolled</p>
                  </div>
                  <span className={`badge ${course.published ? 'badge-success' : 'badge-warning'}`}>
                    {course.published ? 'Published' : 'Draft'}
                  </span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default TeacherDashboard;
