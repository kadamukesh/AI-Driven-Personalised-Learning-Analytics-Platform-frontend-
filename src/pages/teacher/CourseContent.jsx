import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Table from '../../components/common/Table';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';
import courseService from '../../services/courseService';
import { HiBookOpen, HiExternalLink } from 'react-icons/hi';
import toast from 'react-hot-toast';

const TeacherCourseContent = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const data = await courseService.getMyCourses();
      setCourses(data);
    } catch (err) {
      toast.error('Failed to fetch courses');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader className="min-h-[400px]" />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Course Content Management</h1>
        <p className="text-dark-400">Select a course to manage its learning materials, videos, and PDFs.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.length === 0 ? (
          <Card className="col-span-full p-12 text-center">
            <HiBookOpen className="w-16 h-16 text-dark-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">No Courses Found</h3>
            <p className="text-dark-400 mb-6">You need to create a course first before you can add content to it.</p>
            <Button onClick={() => navigate('/teacher/courses')}>Go to Course Management</Button>
          </Card>
        ) : (
          courses.map((course) => (
            <Card key={course.id} className="group hover:border-primary-500/50 transition-all">
              <div className="aspect-video bg-dark-800 relative overflow-hidden">
                {course.thumbnailUrl ? (
                  <img src={course.thumbnailUrl} alt={course.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-primary-500/20">
                    <HiBookOpen className="w-20 h-20" />
                  </div>
                )}
                <div className="absolute top-3 right-3">
                  <Badge variant={course.published ? 'success' : 'warning'}>
                    {course.published ? 'Published' : 'Draft'}
                  </Badge>
                </div>
              </div>
              <Card.Content>
                <h3 className="text-lg font-bold text-white mb-2 line-clamp-1">{course.title}</h3>
                <div className="flex items-center justify-between text-sm text-dark-400 mb-4">
                  <span>{course.category}</span>
                  <span className="flex items-center gap-1">
                    <HiBookOpen className="w-4 h-4" />
                    {course.materialCount || 0} Materials
                  </span>
                </div>
                <Button 
                  className="w-full flex items-center justify-center gap-2"
                  onClick={() => navigate(`/teacher/content/${course.id}`)}
                >
                  Manage Content
                  <HiExternalLink className="w-4 h-4" />
                </Button>
              </Card.Content>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default TeacherCourseContent;
