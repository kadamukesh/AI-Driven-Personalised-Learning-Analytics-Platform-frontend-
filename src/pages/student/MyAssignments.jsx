import { useState, useEffect } from 'react';
import Card from '../../components/common/Card';
import Table from '../../components/common/Table';
import { useParams, Link } from 'react-router-dom';
import Badge from '../../components/common/Badge';
import { HiClipboardList, HiOutlineClock } from 'react-icons/hi';
import assignmentService from '../../services/assignmentService';
import toast from 'react-hot-toast';

const StudentAssignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        const data = await assignmentService.getMyAssignments();
        setAssignments(data);
      } catch (err) {
        toast.error('Failed to load assignments');
      } finally {
        setLoading(false);
      }
    };
    fetchAssignments();
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">My Assignments</h1>
        <p className="text-dark-400">Submit your work and view teacher feedback</p>
      </div>

      <Card>
        <Table>
          <Table.Head>
            <Table.Row>
              <Table.Header>Assignment</Table.Header>
              <Table.Header>Course</Table.Header>
              <Table.Header>Due Date</Table.Header>
              <Table.Header>Grade</Table.Header>
              <Table.Header>Status</Table.Header>
              <Table.Header>Actions</Table.Header>
            </Table.Row>
          </Table.Head>
          <Table.Body>
            {loading ? (
              <Table.Row><Table.Cell colSpan={6} className="text-center py-8"><div className="spinner w-8 h-8 mx-auto"></div></Table.Cell></Table.Row>
            ) : assignments.length === 0 ? (
              <Table.Row><Table.Cell colSpan={6} className="text-center py-8 text-dark-400">No assignments found</Table.Cell></Table.Row>
            ) : (
              assignments.map((asgn) => (
                <Table.Row key={asgn.id}>
                  <Table.Cell className="font-medium text-white">{asgn.title}</Table.Cell>
                  <Table.Cell>{asgn.courseTitle}</Table.Cell>
                  <Table.Cell>
                    <div className="flex items-center gap-1">
                      <HiOutlineClock className="text-dark-400" />
                      {new Date(asgn.dueDate).toLocaleDateString()}
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    {asgn.score !== null ? (
                      <span className="font-bold text-secondary-400">{asgn.score} / {asgn.maxScore}</span>
                    ) : '-'}
                  </Table.Cell>
                  <Table.Cell>
                    <Badge variant={
                      asgn.status === 'SUBMITTED' ? 'primary' : 
                      asgn.status === 'GRADED' ? 'success' : 'warning'
                    }>
                      {asgn.status}
                    </Badge>
                  </Table.Cell>
                  <Table.Cell>
                    <Link 
                      to={`/student/assignments/${asgn.id}`}
                      className="text-primary-400 hover:text-primary-300 text-sm font-medium"
                    >
                      View Details
                    </Link>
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

export default StudentAssignments;
