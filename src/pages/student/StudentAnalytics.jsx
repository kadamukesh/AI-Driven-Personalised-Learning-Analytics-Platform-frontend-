import { useState, useEffect } from 'react';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import analyticsService from '../../services/analyticsService';
import enrollmentService from '../../services/enrollmentService';
import { HiLightBulb, HiTrendingUp, HiExclamation, HiCheckCircle, HiChartBar, HiRefresh } from 'react-icons/hi';
import toast from 'react-hot-toast';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

const StudentAnalytics = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const fetchEnrollments = async () => {
      try {
        const data = await enrollmentService.getMyEnrollments();
        setEnrollments(data);
        if (data.length > 0) {
          setSelectedCourse(data[0].id);
        }
      } catch (err) {
        console.error('Failed to fetch enrollments:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchEnrollments();
  }, []);

  const fetchAnalytics = async (showLoading = false) => {
    if (!selectedCourse) return;
    if (showLoading) setRefreshing(true);
    try {
      const data = await analyticsService.getMyAnalytics(selectedCourse);
      setAnalytics(data);
    } catch (err) {
      console.error('Failed to fetch analytics:', err);
      toast.error('Failed to load analytics');
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [selectedCourse]);

  const handleRefresh = async () => {
    if (!selectedCourse) return;
    setRefreshing(true);
    try {
      // First update analytics, then fetch
      await analyticsService.updateMyAnalytics(selectedCourse);
      await fetchAnalytics();
      toast.success('Analytics refreshed!');
    } catch (err) {
      console.error('Failed to refresh analytics:', err);
      toast.error('Failed to refresh analytics');
    } finally {
      setRefreshing(false);
    }
  };

  const riskColors = {
    LOW: { bg: 'bg-green-500/20', text: 'text-green-400', border: 'border-green-500' },
    MEDIUM: { bg: 'bg-yellow-500/20', text: 'text-yellow-400', border: 'border-yellow-500' },
    HIGH: { bg: 'bg-orange-500/20', text: 'text-orange-400', border: 'border-orange-500' },
    CRITICAL: { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500' },
  };

  const topicData = analytics?.topicScores ? 
    Object.entries(analytics.topicScores).map(([topic, score]) => ({
      topic,
      score: Math.round(score),
      fullMark: 100,
    })) : [];

  const performanceData = [
    { metric: 'Overall Score', value: analytics?.overallScore || 0 },
    { metric: 'Engagement', value: analytics?.engagementRate || 0 },
    { metric: 'Completion', value: analytics?.completionRate || 0 },
    { metric: 'Predicted', value: analytics?.predictedScore || 0 },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner w-12 h-12"></div>
      </div>
    );
  }

  if (enrollments.length === 0) {
    return (
      <div className="text-center py-16">
        <HiChartBar className="w-16 h-16 mx-auto mb-4 text-dark-500" />
        <h2 className="text-xl font-semibold text-white mb-2">No Analytics Available</h2>
        <p className="text-dark-400">Enroll in courses and complete activities to see your analytics.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">My Analytics</h1>
          <p className="text-dark-400">AI-powered insights into your learning journey</p>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="btn btn-secondary flex items-center gap-2"
          >
            <HiRefresh className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
          <select
            value={selectedCourse || ''}
            onChange={(e) => setSelectedCourse(Number(e.target.value))}
            className="input w-auto"
          >
            {enrollments.map((course) => (
              <option key={course.id} value={course.id}>{course.title}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6 text-center">
          <p className="text-dark-400 text-sm">Overall Score</p>
          <p className="text-4xl font-bold text-primary-400 mt-2">{Math.round(analytics?.overallScore || 0)}%</p>
        </Card>
        <Card className="p-6 text-center">
          <p className="text-dark-400 text-sm">Engagement Rate</p>
          <p className="text-4xl font-bold text-secondary-400 mt-2">{Math.round(analytics?.engagementRate || 0)}%</p>
        </Card>
        <Card className="p-6 text-center">
          <p className="text-dark-400 text-sm">Predicted Score</p>
          <p className="text-4xl font-bold text-accent-400 mt-2">{Math.round(analytics?.predictedScore || 0)}%</p>
        </Card>
        <Card className={`p-6 text-center border-2 ${riskColors[analytics?.riskLevel || 'LOW'].border}`}>
          <p className="text-dark-400 text-sm">Risk Level</p>
          <p className={`text-2xl font-bold mt-2 ${riskColors[analytics?.riskLevel || 'LOW'].text}`}>
            {analytics?.riskLevel || 'LOW'}
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Performance Metrics */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Performance Overview</h3>
          <div className="h-64 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={performanceData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis type="number" domain={[0, 100]} stroke="#64748b" />
                <YAxis dataKey="metric" type="category" stroke="#64748b" width={100} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1e293b', 
                    border: '1px solid #334155',
                    borderRadius: '8px'
                  }}
                />
                <Bar dataKey="value" fill="#6366f1" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Topic Performance */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Topic Performance</h3>
          {topicData.length > 0 ? (
            <div className="h-64 min-h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={topicData}>
                  <PolarGrid stroke="#334155" />
                  <PolarAngleAxis dataKey="topic" stroke="#64748b" />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#64748b" />
                  <Radar name="Score" dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.4} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-dark-400">
              Complete more quizzes to see topic analysis
            </div>
          )}
        </Card>
      </div>

      {/* Strengths & Weaknesses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <HiCheckCircle className="w-5 h-5 text-green-400" />
            Strong Topics
          </h3>
          {analytics?.strongTopics?.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {analytics.strongTopics.map((topic, index) => (
                <Badge key={index} variant="success">{topic}</Badge>
              ))}
            </div>
          ) : (
            <p className="text-dark-400">Complete more activities to identify your strengths</p>
          )}
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <HiExclamation className="w-5 h-5 text-red-400" />
            Areas to Improve
          </h3>
          {analytics?.weakTopics?.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {analytics.weakTopics.map((topic, index) => (
                <Badge key={index} variant="danger">{topic}</Badge>
              ))}
            </div>
          ) : (
            <p className="text-dark-400">You're doing great! Keep up the good work.</p>
          )}
        </Card>
      </div>

      {/* AI Recommendations */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <HiLightBulb className="w-5 h-5 text-accent-400" />
          AI Recommendations
        </h3>
        {analytics?.recommendations?.length > 0 ? (
          <ul className="space-y-3">
            {analytics.recommendations.map((rec, index) => (
              <li key={index} className="flex items-start gap-3 p-4 bg-dark-800/50 rounded-lg">
                <HiTrendingUp className="w-5 h-5 text-primary-400 mt-0.5 flex-shrink-0" />
                <span className="text-dark-200">{rec}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-dark-400">Complete more activities to receive personalized recommendations.</p>
        )}
      </Card>
    </div>
  );
};

export default StudentAnalytics;
