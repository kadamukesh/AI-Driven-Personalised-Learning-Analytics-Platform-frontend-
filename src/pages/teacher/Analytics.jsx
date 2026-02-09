import { useState, useEffect } from 'react';
import Card from '../../components/common/Card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import analyticsService from '../../services/analyticsService';
import courseService from '../../services/courseService';
import { HiAcademicCap, HiUserGroup, HiTrendingUp, HiClipboardList } from 'react-icons/hi';
import toast from 'react-hot-toast';

const TeacherAnalytics = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const data = await courseService.getMyCourses();
        setCourses(data);
        if (data.length > 0) {
          setSelectedCourse(data[0].id);
        }
      } catch (err) {
        toast.error('Failed to load courses');
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      const fetchAnalytics = async () => {
        try {
          const data = await analyticsService.getCourseAnalytics(selectedCourse);
          setAnalytics(data);
        } catch (err) {
          toast.error('Failed to load analytics');
        }
      };
      fetchAnalytics();
    }
  }, [selectedCourse]);

  const topicPerformance = analytics?.topicPerformance || [];
  const performanceTrend = analytics?.performanceTrend || [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Course Analytics</h1>
          <p className="text-dark-400">Analyze student performance in your courses</p>
        </div>
        <select
          className="input w-64"
          value={selectedCourse || ''}
          onChange={(e) => setSelectedCourse(e.target.value)}
        >
          {courses.map(course => (
            <option key={course.id} value={course.id}>{course.title}</option>
          ))}
        </select>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="stat-card">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary-500/10 rounded-lg"><HiUserGroup className="w-6 h-6 text-primary-400" /></div>
            <div>
              <p className="text-sm text-dark-400">Enrolled</p>
              <p className="text-2xl font-bold text-white">{analytics?.totalEnrollments || 0}</p>
            </div>
          </div>
        </Card>
        <Card className="stat-card">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-secondary-500/10 rounded-lg"><HiTrendingUp className="w-6 h-6 text-secondary-400" /></div>
            <div>
              <p className="text-sm text-dark-400">Avg. Score</p>
              <p className="text-2xl font-bold text-white">{analytics?.avgScore || 0}%</p>
            </div>
          </div>
        </Card>
        <Card className="stat-card">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-accent-500/10 rounded-lg"><HiAcademicCap className="w-6 h-6 text-accent-400" /></div>
            <div>
              <p className="text-sm text-dark-400">Completion</p>
              <p className="text-2xl font-bold text-white">{analytics?.avgCompletionRate || 0}%</p>
            </div>
          </div>
        </Card>
        <Card className="stat-card">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-red-500/10 rounded-lg"><HiClipboardList className="w-6 h-6 text-red-400" /></div>
            <div>
              <p className="text-sm text-dark-400">At Risk</p>
              <p className="text-2xl font-bold text-white">{analytics?.atRiskCount || 0}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Topic Performance</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topicPerformance} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis type="number" domain={[0, 100]} stroke="#64748b" />
                <YAxis dataKey="topic" type="category" width={100} stroke="#64748b" />
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155' }} />
                <Bar dataKey="score" fill="#6366f1" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Performance Trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={performanceTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="week" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155' }} />
                <Line type="monotone" dataKey="avgScore" stroke="#22c55e" strokeWidth={2} dot={{ fill: '#22c55e' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Risk Assessment */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Risk Distribution</h3>
        <div className="grid grid-cols-4 gap-4">
          <div className="text-center p-4 bg-dark-800 rounded-lg">
            <p className="text-3xl font-bold text-green-400">{analytics?.riskDistribution?.low || 0}</p>
            <p className="text-sm text-dark-400">Low Risk</p>
          </div>
          <div className="text-center p-4 bg-dark-800 rounded-lg">
            <p className="text-3xl font-bold text-yellow-400">{analytics?.riskDistribution?.medium || 0}</p>
            <p className="text-sm text-dark-400">Medium Risk</p>
          </div>
          <div className="text-center p-4 bg-dark-800 rounded-lg">
            <p className="text-3xl font-bold text-orange-400">{analytics?.riskDistribution?.high || 0}</p>
            <p className="text-sm text-dark-400">High Risk</p>
          </div>
          <div className="text-center p-4 bg-dark-800 rounded-lg">
            <p className="text-3xl font-bold text-red-400">{analytics?.riskDistribution?.critical || 0}</p>
            <p className="text-sm text-dark-400">Critical</p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default TeacherAnalytics;
