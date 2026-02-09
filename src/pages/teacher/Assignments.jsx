import { useState, useEffect } from 'react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Table from '../../components/common/Table';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import assignmentService from '../../services/assignmentService';
import courseService from '../../services/courseService';
import { HiPlus, HiPencil, HiTrash, HiCheckCircle } from 'react-icons/hi';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../../utils/constants';

const TeacherAssignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentAssignment, setCurrentAssignment] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dueDate: '',
    maxScore: 100,
    courseId: '',
    materialUrl: '',
    materialType: 'PDF',
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [isSubmissionsModalOpen, setIsSubmissionsModalOpen] = useState(false);
  const [selectedSubmissions, setSelectedSubmissions] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    // Fetch assignments
    try {
      const assignmentsData = await assignmentService.getTeacherAssignments();
      setAssignments(assignmentsData);
    } catch (err) {
      console.error('Failed to fetch assignments:', err);
      toast.error('Failed to load assignments');
    }

    // Fetch courses independently
    try {
      const coursesData = await courseService.getMyCourses();
      setCourses(coursesData);
    } catch (err) {
      console.error('Failed to fetch courses:', err);
      toast.error('Failed to load courses');
    }
    
    setLoading(false);
  };

  const handleOpenModal = (assignment = null) => {
    if (assignment) {
      setCurrentAssignment(assignment);
      setFormData({
        title: assignment.title,
        description: assignment.description,
        dueDate: assignment.dueDate.split('T')[0],
        maxScore: assignment.maxScore,
        courseId: assignment.courseId,
        materialUrl: assignment.materialUrl || '',
        materialType: assignment.materialType || 'PDF',
      });
    } else {
      setCurrentAssignment(null);
      setFormData({
        title: '',
        description: '',
        dueDate: '',
        maxScore: 100,
        courseId: courses[0]?.id || '',
        materialUrl: '',
        materialType: 'PDF',
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let finalMaterialUrl = formData.materialUrl;

      if (selectedFile) {
        toast.loading('Uploading file...', { id: 'uploading' });
        const uploadResp = await assignmentService.uploadFile(selectedFile, 'assignment-material');
        finalMaterialUrl = uploadResp.data.url;
        toast.success('File uploaded', { id: 'uploading' });
      }

      const payload = {
        ...formData,
        materialUrl: finalMaterialUrl,
        courseId: Number(formData.courseId),
        dueDate: formData.dueDate ? `${formData.dueDate}T23:59:59` : null
      };

      if (currentAssignment) {
        await assignmentService.updateAssignment(currentAssignment.id, payload);
        toast.success('Assignment updated');
      } else {
        await assignmentService.createAssignment(payload);
        toast.success('Assignment created');
      }
      setIsModalOpen(false);
      setSelectedFile(null);
      fetchData();
    } catch (err) {
      toast.error('Action failed');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this assignment?')) {
      try {
        await assignmentService.deleteAssignment(id);
        toast.success('Deleted');
        fetchData();
      } catch (err) {
        toast.error('Delete failed');
      }
    }
  };
    
  const handleViewSubmissions = async (assignmentId) => {
    try {
      const submissions = await assignmentService.getSubmissions(assignmentId);
      setSelectedSubmissions(submissions);
      setIsSubmissionsModalOpen(true);
    } catch (err) {
      toast.error('Failed to load submissions');
    }
  };

  const handleGradeSubmission = async (submissionId, score, feedback) => {
    try {
      await assignmentService.gradeSubmission(submissionId, { score, feedback });
      toast.success('Graded successfully');
      // Refresh submissions
      if (currentAssignment) {
        handleViewSubmissions(currentAssignment.id);
      }
    } catch (err) {
      toast.error('Grading failed');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Assignments</h1>
          <p className="text-dark-400">Manage tasks and student submissions</p>
        </div>
        <Button onClick={() => handleOpenModal()} className="flex items-center gap-2">
          <HiPlus className="w-5 h-5" />
          Create Assignment
        </Button>
      </div>

      <Card>
        <Table>
          <Table.Head>
            <Table.Row>
              <Table.Header>Assignment</Table.Header>
              <Table.Header>Course</Table.Header>
              <Table.Header>Due Date</Table.Header>
              <Table.Header>Submissions</Table.Header>
              <Table.Header>Actions</Table.Header>
            </Table.Row>
          </Table.Head>
          <Table.Body>
            {loading ? (
              <Table.Row><Table.Cell colSpan={5} className="text-center py-8"><div className="spinner w-8 h-8 mx-auto"></div></Table.Cell></Table.Row>
            ) : !Array.isArray(assignments) || assignments.length === 0 ? (
              <Table.Row><Table.Cell colSpan={5} className="text-center py-8 text-dark-400">No assignments created yet</Table.Cell></Table.Row>
            ) : (
              assignments.map((asgn) => (
                <Table.Row key={asgn.id}>
                  <Table.Cell className="font-medium text-white">{asgn.title}</Table.Cell>
                  <Table.Cell>{asgn.courseTitle || 'Unknown Course'}</Table.Cell>
                  <Table.Cell>{asgn.dueDate ? new Date(asgn.dueDate).toLocaleDateString() : 'No Date'}</Table.Cell>
                  <Table.Cell>
                    <Badge variant="primary">{asgn.submissionCount || 0} Submissions</Badge>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="flex gap-2">
                      <button onClick={() => { setCurrentAssignment(asgn); handleViewSubmissions(asgn.id); }} className="p-2 text-dark-400 hover:text-green-400 hover:bg-dark-700 rounded-lg" title="View Submissions"><HiCheckCircle className="w-5 h-5" /></button>
                      <button onClick={() => handleOpenModal(asgn)} className="p-2 text-dark-400 hover:text-primary-400 hover:bg-dark-700 rounded-lg" title="Edit"><HiPencil className="w-5 h-5" /></button>
                      <button onClick={() => handleDelete(asgn.id)} className="p-2 text-dark-400 hover:text-red-400 hover:bg-dark-700 rounded-lg" title="Delete"><HiTrash className="w-5 h-5" /></button>
                    </div>
                  </Table.Cell>
                </Table.Row>
              ))
            )}
          </Table.Body>
        </Table>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={currentAssignment ? 'Edit Assignment' : 'New Assignment'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Title" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} required />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Course</label>
              <select className="input" value={formData.courseId} onChange={(e) => setFormData({...formData, courseId: e.target.value})} required>
                {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
            </div>
            <Input label="Max Score" type="number" value={formData.maxScore} onChange={(e) => setFormData({...formData, maxScore: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-1">
              <label className="label">Assignment Task (PDF)</label>
              <input 
                type="file" 
                accept=".pdf"
                className="input h-auto py-2" 
                onChange={(e) => {
                  setSelectedFile(e.target.files[0]);
                  setFormData({...formData, materialType: 'PDF'});
                }} 
              />
              {formData.materialUrl && !selectedFile && (
                <p className="text-xs text-primary-400 mt-1">Existing file: {formData.materialUrl.split('/').pop()}</p>
              )}
            </div>
            <div>
              <label className="label">Type</label>
              <select className="input" value={formData.materialType} onChange={(e) => setFormData({...formData, materialType: e.target.value})}>
                <option value="PDF">PDF</option>
                <option value="VIDEO">Video</option>
                <option value="LINK">Link</option>
              </select>
            </div>
          </div>
          {formData.materialType !== 'PDF' && (
            <Input label="External Link / Video URL" value={formData.materialUrl} onChange={(e) => setFormData({...formData, materialUrl: e.target.value})} placeholder="https://..." />
          )}
          <div>
            <label className="label">Instructions</label>
            <textarea className="input min-h-[100px]" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Assignment</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isSubmissionsModalOpen} onClose={() => setIsSubmissionsModalOpen(false)} title="Student Submissions" size="xl">
        <div className="space-y-4">
          {selectedSubmissions.length === 0 ? (
            <p className="text-center py-8 text-dark-400">No submissions yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-dark-800 text-dark-400 text-xs uppercase">
                  <tr>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Content</th>
                    <th className="px-4 py-3">File</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Score</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-800">
                  {selectedSubmissions.map((sub) => (
                    <tr key={sub.id} className="text-sm">
                      <td className="px-4 py-3 text-white">{sub.studentName}</td>
                      <td className="px-4 py-3 max-w-xs truncate">{sub.content}</td>
                      <td className="px-4 py-3">
                        {sub.fileUrl && (
                          <a 
                            href={sub.fileUrl.startsWith('http') ? sub.fileUrl : `${API_BASE_URL}${sub.fileUrl}`} 
                            target="_blank" 
                            rel="noreferrer" 
                            className="text-primary-400 hover:underline"
                          >
                            View File
                          </a>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={sub.status === 'GRADED' ? 'success' : 'warning'}>{sub.status}</Badge>
                      </td>
                      <td className="px-4 py-3 text-white">{sub.score || '-'}/{currentAssignment?.maxScore}</td>
                      <td className="px-4 py-3">
                        <button 
                          onClick={() => {
                            const score = prompt('Enter score:', sub.score || '');
                            const feedback = prompt('Enter feedback:', sub.feedback || '');
                            if (score !== null) handleGradeSubmission(sub.id, parseInt(score), feedback);
                          }}
                          className="text-primary-400 hover:underline"
                        >
                          Grade
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default TeacherAssignments;
