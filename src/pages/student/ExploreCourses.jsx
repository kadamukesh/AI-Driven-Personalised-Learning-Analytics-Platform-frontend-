import { useState, useEffect } from 'react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import courseService from '../../services/courseService';
import enrollmentService from '../../services/enrollmentService';
import { HiSearch, HiFilter, HiAcademicCap, HiClock, HiUserGroup } from 'react-icons/hi';

const ExploreCourses = () => {
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [categories, setCategories] = useState([]);
  const [enrolling, setEnrolling] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [coursesData, categoriesData] = await Promise.all([
          courseService.getAllCourses(),
          courseService.getCategories(),
        ]);
        setCourses(coursesData);
        setFilteredCourses(coursesData);
        setCategories(categoriesData || []);
      } catch (err) {
        console.error('Failed to fetch courses:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    let result = courses;
    
    if (searchQuery) {
      result = result.filter(c => 
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    if (selectedCategory !== 'all') {
      result = result.filter(c => c.category === selectedCategory);
    }
    
    setFilteredCourses(result);
  }, [searchQuery, selectedCategory, courses]);

  const handleEnroll = async (courseId) => {
    setEnrolling(courseId);
    try {
      await enrollmentService.enroll(courseId);
      // Update UI to show enrolled
      setCourses(courses.map(c => 
        c.id === courseId ? { ...c, enrolled: true } : c
      ));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to enroll');
    } finally {
      setEnrolling(null);
    }
  };

  const difficultyColors = {
    BEGINNER: 'badge-success',
    INTERMEDIATE: 'badge-warning',
    ADVANCED: 'badge-danger',
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner w-12 h-12"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Explore Courses</h1>
        <p className="text-dark-400">Discover new courses and expand your knowledge</p>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <HiSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
          <input
            type="text"
            placeholder="Search courses..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input pl-12"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="input w-auto"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Course Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCourses.length === 0 ? (
          <div className="col-span-full text-center py-12 text-dark-400">
            <HiAcademicCap className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p>No courses found matching your criteria</p>
          </div>
        ) : (
          filteredCourses.map((course) => (
            <Card key={course.id} className="overflow-hidden group hover:border-primary-500/50 transition-all">
              {/* Thumbnail */}
              <div className="h-40 bg-gradient-to-br from-primary-600 to-secondary-600 flex items-center justify-center">
                {course.thumbnailUrl ? (
                  <img src={course.thumbnailUrl} alt={course.title} className="w-full h-full object-cover" />
                ) : (
                  <HiAcademicCap className="w-16 h-16 text-white/50" />
                )}
              </div>
              
              <div className="p-5">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <h3 className="text-lg font-semibold text-white group-hover:text-primary-400 transition-colors line-clamp-2">
                    {course.title}
                  </h3>
                  <span className={`${difficultyColors[course.difficulty]} flex-shrink-0`}>
                    {course.difficulty}
                  </span>
                </div>
                
                <p className="text-dark-400 text-sm line-clamp-2 mb-4">
                  {course.description || 'No description available'}
                </p>
                
                <div className="flex items-center gap-4 text-sm text-dark-400 mb-4">
                  <span className="flex items-center gap-1">
                    <HiUserGroup className="w-4 h-4" />
                    {course.enrollmentCount || 0} students
                  </span>
                  {course.category && (
                    <span className="badge-primary">{course.category}</span>
                  )}
                </div>
                
                <div className="flex items-center justify-between pt-4 border-t border-dark-700">
                  <span className="text-sm text-dark-400">
                    By {course.teacherName}
                  </span>
                  <Button
                    variant={course.enrolled ? 'outline' : 'primary'}
                    size="sm"
                    onClick={() => !course.enrolled && handleEnroll(course.id)}
                    loading={enrolling === course.id}
                    disabled={course.enrolled}
                  >
                    {course.enrolled ? 'Enrolled' : 'Enroll Now'}
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default ExploreCourses;
