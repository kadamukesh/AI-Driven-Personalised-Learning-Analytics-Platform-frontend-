import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';
import assignmentService from '../../services/assignmentService';
import { HiCloudUpload, HiCheckCircle, HiCalendar, HiTag } from 'react-icons/hi';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../../utils/constants';

const AssignmentView = () => {
  const { id } = useParams();
  const [assignment, setAssignment] = useState(null);
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [content, setContent] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [assignmentData, submissionData] = await Promise.all([
          assignmentService.getAssignment(id),
          assignmentService.getMySubmission(id).catch(() => null),
        ]);
        setAssignment(assignmentData);
        setSubmission(submissionData);
        if (submissionData) setContent(submissionData.content);
      } catch (err) {
        toast.error('Failed to load assignment');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return toast.error('Please enter your submission');

    setSubmitting(true);
    try {
      let finalFileUrl = fileUrl;
      if (selectedFile) {
        toast.loading('Uploading solution...', { id: 'submitting' });
        const uploadResp = await assignmentService.uploadFile(selectedFile, 'submission');
        finalFileUrl = uploadResp.data.url;
        toast.success('Solution uploaded', { id: 'submitting' });
      }

      const resp = await assignmentService.submitAssignment(id, { content, fileUrl: finalFileUrl });
      setSubmission(resp);
      toast.success('Assignment submitted successfully!');
    } catch (err) {
      toast.error('Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader className="min-h-[400px]" />;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white mb-2">{assignment.title}</h1>
        <div className="flex flex-wrap gap-3">
          <Badge variant="primary" className="flex items-center gap-1">
            <HiCalendar className="w-4 h-4" />
            Due: {new Date(assignment.dueDate).toLocaleDateString()}
          </Badge>
          <Badge variant="secondary" className="flex items-center gap-1">
            <HiTag className="w-4 h-4" />
            Max Score: {assignment.maxScore}
          </Badge>
          {assignment.teacherName && (
            <Badge variant="outline" className="text-dark-400">
              Instructor: {assignment.teacherName}
            </Badge>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6">
            <h3 className="font-semibold text-white mb-4">Description</h3>
            <p className="text-dark-300 leading-relaxed whitespace-pre-wrap mb-6">{assignment.description}</p>
            
            {assignment.materialUrl && assignment.materialType === 'PDF' && (
              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-white uppercase tracking-wider">Assignment Task (PDF)</h4>
                <div className="relative w-full aspect-[1/1.4] min-h-[600px] rounded-lg overflow-hidden border border-dark-700 bg-dark-900 shadow-2xl">
                  <iframe 
                    src={`${API_BASE_URL}${assignment.materialUrl}`} 
                    className="w-full h-full" 
                    title="Assignment PDF"
                  />
                </div>
                <div className="flex justify-end mt-2">
                  <p className="text-[10px] text-dark-500 italic mr-auto">Uploaded by {assignment.teacherName}</p>
                  <a 
                    href={`${API_BASE_URL}${assignment.materialUrl}`} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="text-primary-400 hover:text-primary-300 text-sm flex items-center gap-1"
                  >
                    Open in new tab
                  </a>
                </div>
              </div>
            )}

            {!assignment.materialUrl && assignment.instructions && (
              <div className="mt-6">
                <h4 className="text-sm font-semibold text-white mb-2 uppercase tracking-wider">Instructions</h4>
                <div className="p-4 bg-dark-800 rounded-lg text-dark-300 whitespace-pre-wrap">
                  {assignment.instructions}
                </div>
              </div>
            )}

            {assignment.materialUrl && (
              <div className="mt-8 pt-6 border-t border-dark-700">
                <h4 className="text-xs font-bold text-dark-400 mb-4 uppercase tracking-widest">Resources</h4>
                <div className="group flex items-center justify-between p-4 bg-dark-800/50 hover:bg-dark-800 rounded-xl border border-dark-700 transition-all duration-200">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-primary-500/10 border border-primary-500/20 flex items-center justify-center text-primary-400 group-hover:scale-110 transition-transform">
                      {assignment.materialType === 'PDF' && <HiTag className="w-6 h-6" />}
                      {assignment.materialType === 'VIDEO' && <HiCloudUpload className="w-6 h-6" />}
                      {assignment.materialType === 'LINK' && <HiTag className="w-6 h-6" />}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {assignment.materialType === 'PDF' ? 'Assignment Guidelines (PDF)' : 
                         assignment.materialType === 'VIDEO' ? 'Reference Video' : 'External Resource'}
                      </p>
                      <p className="text-xs text-dark-400 mt-1">Click to open in a new tab</p>
                    </div>
                  </div>
                  <a 
                    href={assignment.materialUrl.startsWith('http') ? assignment.materialUrl : `${API_BASE_URL}${assignment.materialUrl}`} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="px-4 py-2 bg-primary-500/10 hover:bg-primary-500 text-primary-400 hover:text-white text-xs font-bold rounded-lg transition-all"
                  >
                    Open Resource
                  </a>
                </div>
              </div>
            )}
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold text-white mb-4">Your Submission</h3>
            {submission ? (
              <div className="space-y-4">
                <div className="p-4 bg-dark-800/50 rounded-lg border border-primary-500/30">
                  <p className="text-white whitespace-pre-wrap">{submission.content}</p>
                </div>
                <div className="flex items-center justify-between py-2 border-t border-dark-700">
                  <span className="text-sm text-dark-400">Status</span>
                  <Badge variant={submission.status === 'GRADED' ? 'success' : 'primary'}>{submission.status}</Badge>
                </div>
                {submission.status === 'GRADED' && (
                  <div className="p-4 bg-secondary-500/10 rounded-lg border border-secondary-500/20">
                    <p className="text-secondary-400 font-semibold mb-1">Feedback & Score</p>
                    <p className="text-2xl font-bold text-white mb-2">{submission.score} / {assignment.maxScore}</p>
                    <p className="text-dark-300 italic">"{submission.feedback || 'No feedback provided.'}"</p>
                  </div>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <textarea
                  className="input min-h-[150px]"
                  placeholder="Paste your assignment content or notes here..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  disabled={submitting}
                />
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-dark-400 uppercase">Upload Solution (PDF/Images)</label>
                  <input
                    type="file"
                    className="input h-auto py-2"
                    onChange={(e) => setSelectedFile(e.target.files[0])}
                    disabled={submitting}
                  />
                  <p className="text-[10px] text-dark-500 italic">Or paste a link below if preferred</p>
                  <input
                    type="text"
                    className="input"
                    placeholder="https://docs.google.com/... or shared link"
                    value={fileUrl}
                    onChange={(e) => setFileUrl(e.target.value)}
                    disabled={submitting}
                  />
                </div>
                <Button type="submit" loading={submitting} className="w-full flex items-center gap-2">
                  <HiCloudUpload className="w-5 h-5" />
                  Submit Assignment
                </Button>
              </form>
            )}
          </Card>
        </div>

        <div className="lg:col-span-1 space-y-4">
          <Card className="p-6 bg-primary-500/5 border-primary-500/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-primary-500 flex items-center justify-center text-white">
                <HiCheckCircle className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-white">Submission Tips</h3>
            </div>
            <ul className="space-y-3 text-sm text-dark-400">
              <li>• Read all instructions carefully</li>
              <li>• Check for grammatical errors</li>
              <li>• Ensure you are within the word limit</li>
              <li>• Late submissions may incur penalties</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AssignmentView;
