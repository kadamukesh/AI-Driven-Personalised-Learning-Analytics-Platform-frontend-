import { useState, useEffect } from 'react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Table from '../../components/common/Table';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import courseService from '../../services/courseService';
import { HiPlus, HiPencil, HiTrash, HiEye, HiCloudUpload, HiCloudDownload, HiBookOpen } from 'react-icons/hi';
import toast from 'react-hot-toast';

const TeacherCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentCourse, setCurrentCourse] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    difficulty: 'BEGINNER',
    thumbnailUrl: '',
  });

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

  const handleOpenModal = (course = null) => {
    if (course) {
      setCurrentCourse(course);
      setFormData({
        title: course.title,
        description: course.description,
        category: course.category,
        difficulty: course.difficulty,
        thumbnailUrl: course.thumbnailUrl || '',
      });
    } else {
      setCurrentCourse(null);
      setFormData({
        title: '',
        description: '',
        category: '',
        difficulty: 'BEGINNER',
        thumbnailUrl: '',
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (currentCourse) {
        await courseService.updateCourse(currentCourse.id, formData);
        toast.success('Course updated successfully');
      } else {
        await courseService.createCourse(formData);
        toast.success('Course created successfully');
      }
      setIsModalOpen(false);
      fetchCourses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        await courseService.deleteCourse(id);
        toast.success('Course deleted');
        fetchCourses();
      } catch (err) {
        toast.error('Delete failed');
      }
    }
  };

  const handleTogglePublish = async (id) => {
    try {
      await courseService.togglePublish(id);
      toast.success('Status updated');
      fetchCourses();
    } catch (err) {
      toast.error('Update failed');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Course Management</h1>
          <p className="text-dark-400">Create and manage your educational content</p>
        </div>
        <Button onClick={() => handleOpenModal()} className="flex items-center gap-2">
          <HiPlus className="w-5 h-5" />
          Create Course
        </Button>
      </div>

      <Card>
        <Table>
          <Table.Head>
            <Table.Row>
              <Table.Header>Course</Table.Header>
              <Table.Header>Category</Table.Header>
              <Table.Header>Students</Table.Header>
              <Table.Header>Status</Table.Header>
              <Table.Header>Actions</Table.Header>
            </Table.Row>
          </Table.Head>
          <Table.Body>
            {courses.length === 0 && !loading ? (
              <Table.Row>
                <Table.Cell colSpan={5} className="text-center py-8 text-dark-400">
                  No courses found. Start by creating one!
                </Table.Cell>
              </Table.Row>
            ) : (
              courses.map((course) => (
                <Table.Row key={course.id}>
                  <Table.Cell>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded bg-primary-500/20 flex items-center justify-center text-primary-400 font-bold">
                        {course.title[0]}
                      </div>
                      <div>
                        <p className="font-medium text-white">{course.title}</p>
                        <p className="text-xs text-dark-500">{course.difficulty}</p>
                      </div>
                    </div>
                  </Table.Cell>
                  <Table.Cell>{course.category}</Table.Cell>
                  <Table.Cell>{course.enrollmentCount || 0}</Table.Cell>
                  <Table.Cell>
                    <Badge variant={course.published ? 'success' : 'warning'}>
                      {course.published ? 'Published' : 'Draft'}
                    </Badge>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => handleTogglePublish(course.id)}
                        title={course.published ? "Unpublish" : "Publish"}
                        className="p-2 text-dark-400 hover:text-white hover:bg-dark-700 rounded-lg transition-colors"
                      >
                        {course.published ? <HiCloudDownload className="w-5 h-5" /> : <HiCloudUpload className="w-5 h-5" />}
                      </button>
                      <button 
                        onClick={() => window.location.href = `/teacher/content/${course.id}`}
                        title="Manage Content"
                        className="p-2 text-dark-400 hover:text-primary-400 hover:bg-dark-700 rounded-lg transition-colors"
                      >
                        <HiBookOpen className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => handleOpenModal(course)}
                        className="p-2 text-dark-400 hover:text-primary-400 hover:bg-dark-700 rounded-lg transition-colors"
                      >
                        <HiPencil className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => handleDelete(course.id)}
                        className="p-2 text-dark-400 hover:text-red-400 hover:bg-dark-700 rounded-lg transition-colors"
                      >
                        <HiTrash className="w-5 h-5" />
                      </button>
                    </div>
                  </Table.Cell>
                </Table.Row>
              ))
            )}
          </Table.Body>
        </Table>
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={currentCourse ? 'Edit Course' : 'Create New Course'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Course Title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. Introduction to AI"
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              placeholder="e.g. Computer Science"
              required
            />
            <div>
              <label className="label">Difficulty</label>
              <select
                className="input"
                value={formData.difficulty}
                onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
              >
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label">Description</label>
            <textarea
              className="input min-h-[100px]"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Tell students what they will learn..."
            />
          </div>
          <Input
            label="Thumbnail URL"
            value={formData.thumbnailUrl}
            onChange={(e) => setFormData({ ...formData, thumbnailUrl: e.target.value })}
            placeholder="https://example.com/image.jpg"
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit">{currentCourse ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default TeacherCourses;
