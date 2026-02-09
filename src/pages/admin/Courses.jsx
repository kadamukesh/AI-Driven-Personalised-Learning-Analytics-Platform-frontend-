import { useState, useEffect } from 'react';
import Card from '../../components/common/Card';
import Table from '../../components/common/Table';
import Badge from '../../components/common/Badge';
import Input from '../../components/common/Input';
import courseService from '../../services/courseService';
import { HiCollection, HiCheck, HiX, HiTrendingUp } from 'react-icons/hi';
import toast from 'react-hot-toast';

const AdminCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const data = await courseService.getAllCourses(); // Admin gets version with teacher info
      setCourses(data);
    } catch (err) {
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const filteredCourses = courses.filter(c => 
    c.title.toLowerCase().includes(search.toLowerCase()) || 
    c.teacherName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Platform Courses</h1>
          <p className="text-dark-400">Overview of all educational content</p>
        </div>
        <Input 
          placeholder="Search by course or teacher..." 
          className="w-64" 
          value={search} 
          onChange={(e) => setSearch(e.target.value)} 
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="stat-card">
          <p className="stat-card-label">Total Courses</p>
          <p className="stat-card-value text-primary-400">{courses.length}</p>
        </Card>
        <Card className="stat-card">
          <p className="stat-card-label">Published</p>
          <p className="stat-card-value text-secondary-400">{courses.filter(c => c.published).length}</p>
        </Card>
        <Card className="stat-card">
          <p className="stat-card-label">Avg. Enrollment</p>
          <p className="stat-card-value text-accent-400">
            {courses.length > 0 ? Math.round(courses.reduce((acc, c) => acc + (c.enrollmentCount || 0), 0) / courses.length) : 0}
          </p>
        </Card>
        <Card className="stat-card">
          <p className="stat-card-label">Drafts</p>
          <p className="stat-card-value text-dark-400">{courses.filter(c => !c.published).length}</p>
        </Card>
      </div>

      <Card>
        <Table>
          <Table.Head>
            <Table.Row>
              <Table.Header>Course Title</Table.Header>
              <Table.Header>Teacher</Table.Header>
              <Table.Header>Category</Table.Header>
              <Table.Header>Students</Table.Header>
              <Table.Header>Status</Table.Header>
            </Table.Row>
          </Table.Head>
          <Table.Body>
            {loading ? (
              <Table.Row><Table.Cell colSpan={5} className="text-center py-8"><div className="spinner w-8 h-8 mx-auto"></div></Table.Cell></Table.Row>
            ) : filteredCourses.map((c) => (
              <Table.Row key={c.id}>
                <Table.Cell className="font-medium text-white">{c.title}</Table.Cell>
                <Table.Cell>{c.teacherName}</Table.Cell>
                <Table.Cell>{c.category}</Table.Cell>
                <Table.Cell>{c.enrollmentCount || 0}</Table.Cell>
                <Table.Cell>
                  <Badge variant={c.published ? 'success' : 'warning'}>{c.published ? 'Published' : 'Draft'}</Badge>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </Card>
    </div>
  );
};

export default AdminCourses;
