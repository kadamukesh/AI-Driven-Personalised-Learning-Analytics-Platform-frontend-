import { useState, useEffect } from 'react';
import Card from '../../components/common/Card';
import Table from '../../components/common/Table';
import Badge from '../../components/common/Badge';
import Input from '../../components/common/Input';
import analyticsService from '../../services/analyticsService';
import { HiUser, HiTrendingUp, HiTrendingDown, HiExclamation } from 'react-icons/hi';
import toast from 'react-hot-toast';

const TeacherStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const data = await analyticsService.getTeacherStudentAnalytics();
        setStudents(data);
      } catch (err) {
        toast.error('Failed to load student data');
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, []);

  const filteredStudents = students.filter(s => 
    s.studentName.toLowerCase().includes(search.toLowerCase()) || 
    s.courseTitle.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Student Progress</h1>
          <p className="text-dark-400">Monitor performance and identify students at risk</p>
        </div>
        <Input 
          placeholder="Search student or course..." 
          className="w-64" 
          value={search} 
          onChange={(e) => setSearch(e.target.value)} 
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="stat-card border-l-4 border-l-red-500">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-red-500/10 rounded-lg text-red-500"><HiExclamation className="w-6 h-6" /></div>
            <div>
              <p className="text-sm text-dark-400">At-Risk Students</p>
              <p className="text-2xl font-bold text-white">{students.filter(s => s.riskLevel === 'HIGH' || s.riskLevel === 'CRITICAL').length}</p>
            </div>
          </div>
        </Card>
        <Card className="stat-card border-l-4 border-l-primary-500">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary-500/10 rounded-lg text-primary-500"><HiUser className="w-6 h-6" /></div>
            <div>
              <p className="text-sm text-dark-400">Total Enrolled</p>
              <p className="text-2xl font-bold text-white">{students.length}</p>
            </div>
          </div>
        </Card>
        <Card className="stat-card border-l-4 border-l-secondary-500">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-secondary-500/10 rounded-lg text-secondary-500"><HiTrendingUp className="w-6 h-6" /></div>
            <div>
              <p className="text-sm text-dark-400">Avg. Completion</p>
              <p className="text-2xl font-bold text-white">
                {students.length > 0 
                  ? Math.round(students.reduce((acc, s) => acc + s.completionRate, 0) / students.length)
                  : 0}%
              </p>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <Table>
          <Table.Head>
            <Table.Row>
              <Table.Header>Student</Table.Header>
              <Table.Header>Course</Table.Header>
              <Table.Header>Progress</Table.Header>
              <Table.Header>Risk Level</Table.Header>
              <Table.Header>Actions</Table.Header>
            </Table.Row>
          </Table.Head>
          <Table.Body>
            {loading ? (
              <Table.Row><Table.Cell colSpan={5} className="text-center py-8"><div className="spinner w-8 h-8 mx-auto"></div></Table.Cell></Table.Row>
            ) : filteredStudents.length === 0 ? (
              <Table.Row><Table.Cell colSpan={5} className="text-center py-8 text-dark-400">No data found</Table.Cell></Table.Row>
            ) : (
              filteredStudents.map((s) => (
                <Table.Row key={`${s.studentId}-${s.courseId}`}>
                  <Table.Cell className="font-medium text-white">{s.studentName}</Table.Cell>
                  <Table.Cell>{s.courseTitle}</Table.Cell>
                  <Table.Cell>
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 bg-dark-700 rounded-full overflow-hidden">
                        <div className="h-full bg-primary-500" style={{ width: `${s.completionRate}%` }}></div>
                      </div>
                      <span className="text-xs text-dark-400">{s.completionRate}%</span>
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <Badge variant={
                      s.riskLevel === 'LOW' ? 'success' : 
                      s.riskLevel === 'MEDIUM' ? 'warning' : 'danger'
                    }>
                      {s.riskLevel}
                    </Badge>
                  </Table.Cell>
                  <Table.Cell>
                    <button className="text-primary-400 hover:text-primary-300 text-sm font-medium">View Analysis</button>
                  </Table.Cell>
                </Table.Row>
              ))
            )}
          </Table.Body>
        </Table>
      </Card>
    </div>
  );
};

export default TeacherStudents;
