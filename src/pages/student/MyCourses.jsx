import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';
import enrollmentService from '../../services/enrollmentService';
import { HiPlay, HiAcademicCap, HiClock, HiChartBar } from 'react-icons/hi';
import toast from 'react-hot-toast';

const MyCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyCourses = async () => {
      try {
        const data = await enrollmentService.getMyEnrollments();
        setCourses(data);
      } catch (err) {
        toast.error('Failed to load your courses');
      } finally {
        setLoading(false);
      }
    };
    fetchMyCourses();
  }, []);

  if (loading) return <Loader className="min-h-[400px]" />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">My Learning</h1>
        <p className="text-dark-400">Continue your educational journey</p>
      </div>

      {courses.length === 0 ? (
        <Card className="p-12 text-center">
          <HiAcademicCap className="w-16 h-16 text-dark-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">No Courses Yet</h3>
          <p className="text-dark-400 mb-6">Start learning by exploring our course catalog.</p>
          <Link to="/student/explore" className="btn btn-primary">Explore Courses</Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <Card key={course.id} className="overflow-hidden hover:border-primary-500/50 transition-all group">
              <div className="h-32 bg-gradient-to-br from-primary-600/30 to-secondary-600/30 flex items-center justify-center relative">
                <HiAcademicCap className="w-16 h-16 text-primary-400 opacity-50" />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-900/80 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4">
                  <Badge variant="primary" className="text-xs">{course.category}</Badge>
                </div>
              </div>
              <div className="p-5">
                <h3 className="font-bold text-white mb-1 group-hover:text-primary-400 transition-colors line-clamp-2">
                  {course.title}
                </h3>
                <p className="text-xs text-dark-500 mb-4">{course.teacherName}</p>

                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-dark-400">Progress</span>
                    <span className="text-primary-400 font-bold">{course.progress || 0}%</span>
                  </div>
                  <div className="progress-bar h-2">
                    <div className="progress-bar-fill" style={{ width: `${course.progress || 0}%` }}></div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Link
                    to={`/student/courses/${course.id}`}
                    className="flex-1 btn btn-primary py-2 text-sm flex items-center justify-center gap-2"
                  >
                    <HiPlay className="w-4 h-4" />
                    Continue
                  </Link>
                  <Link
                    to={`/student/analytics?courseId=${course.id}`}
                    className="btn btn-outline py-2 px-3"
                    title="View Analytics"
                  >
                    <HiChartBar className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyCourses;
