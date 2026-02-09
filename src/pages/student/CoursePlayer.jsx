import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';
import courseService from '../../services/courseService';
import enrollmentService from '../../services/enrollmentService';
import { HiPlay, HiDocumentText, HiLink, HiChevronRight, HiCheckCircle, HiBookOpen, HiExternalLink, HiChevronUp, HiChevronDown } from 'react-icons/hi';
import toast from 'react-hot-toast';

const API_BASE_URL = 'http://localhost:8080/api';

const CoursePlayer = () => {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeMaterial, setActiveMaterial] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [courseData, enrollmentData] = await Promise.all([
          courseService.getCourseById(id),
          enrollmentService.checkEnrollment(id),
        ]);
        setCourse(courseData);
        setEnrollment(enrollmentData);
        if (courseData.materials?.length > 0) {
          // Sort materials by orderIndex
          const sortedMaterials = [...courseData.materials].sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
          setActiveMaterial(sortedMaterials[0]);
        }
      } catch (err) {
        toast.error('Failed to load course details');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleCompleteProgress = async () => {
    try {
      const newProgress = Math.min((enrollment?.progress || 0) + 10, 100);
      await enrollmentService.updateProgress(id, newProgress);
      setEnrollment({ ...enrollment, progress: newProgress });
      toast.success('Progress updated!');
    } catch (err) {
      toast.error('Failed to update progress');
    }
  };

  const getYouTubeId = (url) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const renderContent = () => {
    if (!activeMaterial) {
      return (
        <div className="text-center p-8">
          <HiBookOpen className="w-20 h-20 text-dark-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">No Content Available</h2>
          <p className="text-dark-400">The instructor hasn't added any materials to this course yet.</p>
        </div>
      );
    }

    if (activeMaterial.materialType === 'VIDEO') {
      const ytId = getYouTubeId(activeMaterial.fileUrl);
      if (ytId) {
        return (
          <iframe 
            src={`https://www.youtube.com/embed/${ytId}`}
            className="w-full h-full"
            title={activeMaterial.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          ></iframe>
        );
      }
      return (
        <video 
          src={activeMaterial.fileUrl.startsWith('http') ? activeMaterial.fileUrl : `${API_BASE_URL}${activeMaterial.fileUrl}`} 
          controls 
          className="w-full h-full"
          onEnded={handleCompleteProgress}
        />
      );
    }

    if (activeMaterial.materialType === 'PDF') {
      return (
        <iframe 
          src={activeMaterial.fileUrl.startsWith('http') ? activeMaterial.fileUrl : `${API_BASE_URL}${activeMaterial.fileUrl}`} 
          className="w-full h-full rounded-lg"
          title={activeMaterial.title}
        ></iframe>
      );
    }

    return (
      <div className="text-center p-8">
        <HiLink className="w-20 h-20 text-primary-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-white mb-4">{activeMaterial.title}</h2>
        <p className="text-dark-400 mb-6">{activeMaterial.description}</p>
        <Button 
          onClick={() => window.open(activeMaterial.fileUrl, '_blank')}
          className="flex items-center gap-2 mx-auto"
        >
          <HiExternalLink className="w-5 h-5" />
          Open External Resource
        </Button>
      </div>
    );
  };

  if (loading) return <Loader className="min-h-[400px]" />;
  if (!course) return <div className="text-center py-12">Course not found</div>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 animate-fade-in">
      {/* Content Area */}
      <div className="lg:col-span-3 space-y-6">
        <Card className="overflow-hidden">
          <div className={`bg-black flex items-center justify-center relative ${
            activeMaterial?.materialType === 'LINK' ? 'aspect-video' : 'aspect-video lg:aspect-[16/10]'
          }`}>
            {renderContent()}
          </div>
          <Card.Content>
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-2xl font-bold text-white">{activeMaterial?.title || 'Course Overview'}</h1>
              <Button variant="outline" size="sm" onClick={handleCompleteProgress} className="flex items-center gap-2">
                <HiCheckCircle className="w-5 h-5 text-green-500" />
                Mark as Complete
              </Button>
            </div>
            <p className="text-dark-400 whitespace-pre-wrap">{activeMaterial?.description || course.description}</p>
          </Card.Content>
        </Card>

        {/* Tabbed Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6">
            <h3 className="font-semibold text-white mb-4">Course Info</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-dark-400">Instructor</span>
                <span className="text-white">{course.teacherName}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-dark-400">Difficulty</span>
                <Badge variant="primary">{course.difficulty}</Badge>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-dark-400">Category</span>
                <span className="text-white">{course.category}</span>
              </div>
            </div>
          </Card>
          <Card className="p-6">
            <h3 className="font-semibold text-white mb-4">Your Progress</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-dark-400">Completion</span>
                <span className="text-sm font-bold text-primary-400">{enrollment?.progress || 0}%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-bar-fill" style={{ width: `${enrollment?.progress || 0}%` }}></div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Sidebar - Course Content List */}
      <div className="lg:col-span-1 space-y-4">
        <Card className="p-0 overflow-hidden">
          <div className="p-4 border-b border-dark-700 bg-dark-800/50">
            <h3 className="font-bold text-white">Course Content</h3>
          </div>
          <div className="max-h-[600px] overflow-y-auto scrollbar-thin">
            {course.materials?.map((material, index) => (
              <button
                key={material.id}
                onClick={() => setActiveMaterial(material)}
                className={`w-full flex items-center gap-3 p-4 text-left border-b border-dark-700 transition-colors ${
                  activeMaterial?.id === material.id ? 'bg-primary-500/10 border-l-4 border-l-primary-500' : 'hover:bg-dark-800'
                }`}
              >
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-dark-800 flex items-center justify-center text-xs font-bold text-dark-400">
                  {index + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium truncate ${activeMaterial?.id === material.id ? 'text-primary-400' : 'text-dark-200'}`}>
                    {material.title}
                  </p>
                  <p className="text-xs text-dark-500 flex items-center gap-1 mt-1">
                    {material.type === 'VIDEO' ? <HiPlay className="w-3 h-3" /> : <HiDocumentText className="w-3 h-3" />}
                    {material.type}
                  </p>
                </div>
                <HiChevronRight className={`w-5 h-5 text-dark-600 transition-transform ${activeMaterial?.id === material.id ? 'rotate-90' : ''}`} />
              </button>
            ))}
          </div>
        </Card>

        {/* Assessments */}
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-dark-400 px-1">ASSESSMENTS</h4>
          <Link to={`/student/courses/${id}/quizzes`} className="card p-4 flex items-center justify-between hover:border-primary-500/50 transition-all group">
            <span className="text-sm font-medium text-dark-200 group-hover:text-white">Quizzes</span>
            <Badge variant="secondary">{course.quizCount || 0}</Badge>
          </Link>
          <Link to={`/student/courses/${id}/assignments`} className="card p-4 flex items-center justify-between hover:border-primary-500/50 transition-all group">
            <span className="text-sm font-medium text-dark-200 group-hover:text-white">Assignments</span>
            <Badge variant="primary">{course.assignmentCount || 0}</Badge>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CoursePlayer;
