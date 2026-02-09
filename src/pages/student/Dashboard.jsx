import { useState, useEffect } from 'react';
import Card from '../../components/common/Card';
import enrollmentService from '../../services/enrollmentService';
import analyticsService from '../../services/analyticsService';
import { useAuth } from '../../context/AuthContext';
import { HiBookOpen, HiClipboardCheck, HiLightBulb, HiTrendingUp, HiArrowRight } from 'react-icons/hi';
import { RadialBarChart, RadialBar, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { Link } from 'react-router-dom';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [enrollData, recsData] = await Promise.all([
          enrollmentService.getMyEnrollments(),
          analyticsService.getRecommendations(),
        ]);
        setEnrollments(enrollData);
        setRecommendations(recsData);
      } catch (err) {
        console.error('Failed to fetch data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const avgProgress = enrollments.length > 0 
    ? Math.round(enrollments.reduce((acc, e) => acc + (e.progress || 0), 0) / enrollments.length)
    : 0;

  const stats = [
    { label: 'Enrolled Courses', value: enrollments.length, icon: HiBookOpen, color: 'from-primary-500 to-primary-600' },
    { label: 'Avg Progress', value: `${avgProgress}%`, icon: HiTrendingUp, color: 'from-secondary-500 to-secondary-600' },
    { label: 'Completed', value: enrollments.filter(e => e.status === 'COMPLETED').length, icon: HiClipboardCheck, color: 'from-accent-500 to-accent-600' },
    { label: 'Recommendations', value: recommendations.length, icon: HiLightBulb, color: 'from-purple-500 to-purple-600' },
  ];

  const progressData = [{ name: 'Progress', value: avgProgress, fill: '#6366f1' }];

  const weeklyProgress = [
    { day: 'Mon', progress: 65 },
    { day: 'Tue', progress: 70 },
    { day: 'Wed', progress: 68 },
    { day: 'Thu', progress: 75 },
    { day: 'Fri', progress: 82 },
    { day: 'Sat', progress: 85 },
    { day: 'Sun', progress: 88 },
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
          <p className="text-dark-400">Track your learning progress and recommendations</p>
        </div>
        <Link to="/student/explore" className="btn-primary flex items-center gap-2">
          Explore Courses
          <HiArrowRight className="w-5 h-5" />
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Overall Progress */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Overall Progress</h3>
          <div className="h-48 min-h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart cx="50%" cy="50%" innerRadius="60%" outerRadius="100%" data={progressData} startAngle={180} endAngle={0}>
                <RadialBar minAngle={15} background clockWise dataKey="value" cornerRadius={10} fill="#6366f1" />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-center text-4xl font-bold text-white mt-2">{avgProgress}%</p>
          <p className="text-center text-dark-400 text-sm">Average completion</p>
        </Card>

        {/* Weekly Activity */}
        <Card className="lg:col-span-2 p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Weekly Learning Activity</h3>
          <div className="h-48 min-h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyProgress}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="day" stroke="#64748b" />
                <YAxis stroke="#64748b" domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1e293b', 
                    border: '1px solid #334155',
                    borderRadius: '8px'
                  }}
                />
                <Line type="monotone" dataKey="progress" stroke="#22c55e" strokeWidth={3} dot={{ fill: '#22c55e' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Recommendations & Enrolled Courses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recommendations */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-white mb-4">AI Recommendations</h3>
          {recommendations.length === 0 ? (
            <p className="text-dark-400 text-center py-4">Complete more activities to get personalized recommendations!</p>
          ) : (
            <ul className="space-y-3">
              {recommendations.map((rec, index) => (
                <li key={index} className="flex items-start gap-3 p-3 bg-dark-800/50 rounded-lg">
                  <HiLightBulb className="w-5 h-5 text-accent-400 mt-0.5 flex-shrink-0" />
                  <span className="text-dark-200">{rec}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Enrolled Courses */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-white mb-4">My Courses</h3>
          <div className="space-y-4">
            {enrollments.length === 0 ? (
              <div className="text-center py-8 text-dark-400">
                <p>No courses yet. Start exploring!</p>
                <Link to="/student/explore" className="text-primary-400 hover:text-primary-300">
                  Browse courses →
                </Link>
              </div>
            ) : (
              enrollments.slice(0, 4).map((course) => (
                <div key={course.id} className="p-3 bg-dark-800/50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-white font-medium">{course.title}</p>
                    <span className="text-sm text-dark-400">{Math.round(course.progress || 0)}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-bar-fill" style={{ width: `${course.progress || 0}%` }}></div>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default StudentDashboard;
