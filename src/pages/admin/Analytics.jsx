import { useState, useEffect } from 'react';
import Card from '../../components/common/Card';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import analyticsService from '../../services/analyticsService';
import { HiUser, HiCollection, HiAcademicCap, HiTrendingUp, HiExclamation } from 'react-icons/hi';
import toast from 'react-hot-toast';

const AdminAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const data = await analyticsService.getPlatformAnalytics();
        setAnalytics(data);
      } catch (err) {
        toast.error('Failed to load analytics');
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  const COLORS = ['#6366f1', '#22c55e', '#f97316', '#ef4444'];

  const roleDistribution = analytics ? [
    { name: 'Students', value: analytics.totalStudents || 0 },
    { name: 'Teachers', value: analytics.totalTeachers || 0 },
    { name: 'Admins', value: analytics.totalAdmins || 1 },
  ] : [];

  const enrollmentTrend = analytics?.enrollmentTrend || [
    { month: 'Jan', enrollments: 0 },
    { month: 'Feb', enrollments: 0 },
    { month: 'Mar', enrollments: 0 },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Platform Analytics</h1>
        <p className="text-dark-400">Comprehensive insights into platform performance</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="stat-card border-l-4 border-l-primary-500">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary-500/10 rounded-lg"><HiUser className="w-6 h-6 text-primary-400" /></div>
            <div>
              <p className="text-sm text-dark-400">Total Users</p>
              <p className="text-2xl font-bold text-white">{analytics?.totalUsers || 0}</p>
            </div>
          </div>
        </Card>
        <Card className="stat-card border-l-4 border-l-secondary-500">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-secondary-500/10 rounded-lg"><HiCollection className="w-6 h-6 text-secondary-400" /></div>
            <div>
              <p className="text-sm text-dark-400">Total Courses</p>
              <p className="text-2xl font-bold text-white">{analytics?.totalCourses || 0}</p>
            </div>
          </div>
        </Card>
        <Card className="stat-card border-l-4 border-l-accent-500">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-accent-500/10 rounded-lg"><HiAcademicCap className="w-6 h-6 text-accent-400" /></div>
            <div>
              <p className="text-sm text-dark-400">Total Enrollments</p>
              <p className="text-2xl font-bold text-white">{analytics?.totalEnrollments || 0}</p>
            </div>
          </div>
        </Card>
        <Card className="stat-card border-l-4 border-l-red-500">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-red-500/10 rounded-lg"><HiExclamation className="w-6 h-6 text-red-400" /></div>
            <div>
              <p className="text-sm text-dark-400">At-Risk Students</p>
              <p className="text-2xl font-bold text-white">{analytics?.atRiskStudents || 0}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Enrollment Trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={enrollmentTrend}>
                <defs>
                  <linearGradient id="colorEnrollments" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="month" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155' }} />
                <Area type="monotone" dataKey="enrollments" stroke="#6366f1" fillOpacity={1} fill="url(#colorEnrollments)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold text-white mb-4">User Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={roleDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {roleDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 mt-4">
            {roleDistribution.map((entry, index) => (
              <div key={entry.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index] }}></div>
                <span className="text-xs text-dark-400">{entry.name}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <HiTrendingUp className="w-5 h-5 text-secondary-400" />
            <h3 className="font-semibold text-white">Avg. Completion Rate</h3>
          </div>
          <p className="text-4xl font-bold gradient-text">{analytics?.avgCompletionRate || 0}%</p>
          <p className="text-xs text-dark-500 mt-1">Across all courses</p>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <HiAcademicCap className="w-5 h-5 text-primary-400" />
            <h3 className="font-semibold text-white">Quizzes Completed</h3>
          </div>
          <p className="text-4xl font-bold text-primary-400">{analytics?.totalQuizAttempts || 0}</p>
          <p className="text-xs text-dark-500 mt-1">This month</p>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <HiCollection className="w-5 h-5 text-accent-400" />
            <h3 className="font-semibold text-white">Assignments Submitted</h3>
          </div>
          <p className="text-4xl font-bold text-accent-400">{analytics?.totalSubmissions || 0}</p>
          <p className="text-xs text-dark-500 mt-1">This month</p>
        </Card>
      </div>
    </div>
  );
};

export default AdminAnalytics;
