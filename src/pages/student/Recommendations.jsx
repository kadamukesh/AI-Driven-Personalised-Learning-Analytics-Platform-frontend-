import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';
import analyticsService from '../../services/analyticsService';
import { 
  HiLightBulb, 
  HiAcademicCap, 
  HiBookOpen, 
  HiCheckCircle, 
  HiChartBar, 
  HiSparkles,
  HiExclamation,
  HiTrendingUp,
  HiRefresh
} from 'react-icons/hi';
import toast from 'react-hot-toast';

const StudentRecommendations = () => {
  const [generalRecommendations, setGeneralRecommendations] = useState([]);
  const [courseAnalytics, setCourseAnalytics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const [recsData, coursesData] = await Promise.all([
        analyticsService.getRecommendations(),
        analyticsService.getMyAllCoursesAnalytics()
      ]);
      setGeneralRecommendations(recsData);
      setCourseAnalytics(coursesData);
    } catch (err) {
      console.error('Failed to load recommendations:', err);
      toast.error('Failed to load recommendations');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    toast.success('Recommendations refreshed!');
  };

  const getRiskBadgeVariant = (riskLevel) => {
    switch (riskLevel) {
      case 'LOW': return 'success';
      case 'MEDIUM': return 'warning';
      case 'HIGH': return 'danger';
      case 'CRITICAL': return 'danger';
      default: return 'primary';
    }
  };

  const getProgressBadgeVariant = (progress) => {
    if (progress >= 70) return 'success';
    if (progress >= 30) return 'warning';
    return 'primary';
  };

  if (loading) return <Loader className="min-h-[400px]" />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <HiSparkles className="w-7 h-7 text-accent-400" />
            AI Recommendations
          </h1>
          <p className="text-dark-400">Personalized suggestions to improve your learning journey</p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="btn btn-secondary flex items-center gap-2"
        >
          <HiRefresh className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {/* General Recommendations */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <HiLightBulb className="w-5 h-5 text-yellow-400" />
          Overall Recommendations
        </h2>
        {generalRecommendations.length > 0 ? (
          <ul className="space-y-3">
            {generalRecommendations.map((rec, index) => (
              <li key={index} className="flex items-start gap-3 p-4 bg-dark-800/50 rounded-lg border border-dark-700">
                <HiCheckCircle className="w-5 h-5 text-primary-400 mt-0.5 flex-shrink-0" />
                <span className="text-dark-200">{rec}</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-center py-8">
            <HiChartBar className="w-12 h-12 mx-auto mb-3 text-dark-600" />
            <p className="text-dark-400">Complete quizzes and assignments to receive personalized recommendations.</p>
          </div>
        )}
      </Card>

      {/* Course-Specific Analytics & Recommendations */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <HiAcademicCap className="w-5 h-5 text-secondary-400" />
          Course-Specific Insights
        </h2>
        
        {courseAnalytics.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {courseAnalytics.map((course) => (
              <Card key={course.courseId} className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                    <HiBookOpen className="w-5 h-5 text-primary-400" />
                    {course.courseTitle}
                  </h3>
                  <Badge variant={getRiskBadgeVariant(course.riskLevel)}>
                    {course.riskLevel || 'LOW'} Risk
                  </Badge>
                </div>

                {/* Course Stats */}
                <div className="grid grid-cols-3 gap-4 mb-4 p-3 bg-dark-800/50 rounded-lg">
                  <div className="text-center">
                    <p className="text-xs text-dark-400">Score</p>
                    <p className="text-xl font-bold text-primary-400">
                      {Math.round(course.overallScore || 0)}%
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-dark-400">Progress</p>
                    <p className="text-xl font-bold text-secondary-400">
                      {Math.round(course.completionRate || 0)}%
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-dark-400">Engagement</p>
                    <p className="text-xl font-bold text-accent-400">
                      {Math.round(course.engagementRate || 0)}%
                    </p>
                  </div>
                </div>

                {/* Weak Topics */}
                {course.weakTopics && course.weakTopics.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm text-dark-400 mb-2 flex items-center gap-1">
                      <HiExclamation className="w-4 h-4 text-red-400" />
                      Focus Areas:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {course.weakTopics.map((topic, idx) => (
                        <Badge key={idx} variant="danger">{topic}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Strong Topics */}
                {course.strongTopics && course.strongTopics.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm text-dark-400 mb-2 flex items-center gap-1">
                      <HiCheckCircle className="w-4 h-4 text-green-400" />
                      Strong Areas:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {course.strongTopics.map((topic, idx) => (
                        <Badge key={idx} variant="success">{topic}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Course Recommendations */}
                {course.recommendations && course.recommendations.length > 0 && (
                  <div>
                    <p className="text-sm text-dark-400 mb-2 flex items-center gap-1">
                      <HiTrendingUp className="w-4 h-4 text-primary-400" />
                      Suggestions:
                    </p>
                    <ul className="space-y-2">
                      {course.recommendations.slice(0, 3).map((rec, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-dark-300">
                          <HiLightBulb className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" />
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Action Link */}
                <div className="mt-4 pt-4 border-t border-dark-700">
                  <Link 
                    to={`/student/course/${course.courseId}`}
                    className="text-primary-400 hover:text-primary-300 text-sm flex items-center gap-1"
                  >
                    <HiBookOpen className="w-4 h-4" />
                    Continue Learning →
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-8 text-center">
            <HiBookOpen className="w-16 h-16 mx-auto mb-4 text-dark-500" />
            <h2 className="text-xl font-semibold text-white mb-2">No Courses Enrolled</h2>
            <p className="text-dark-400 mb-4">Enroll in courses to receive personalized recommendations.</p>
            <Link to="/student/explore" className="btn btn-primary">Explore Courses</Link>
          </Card>
        )}
      </div>
    </div>
  );
};

export default StudentRecommendations;
