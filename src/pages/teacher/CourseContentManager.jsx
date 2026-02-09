import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import Loader from '../../components/common/Loader';
import materialService from '../../services/materialService';
import courseService from '../../services/courseService';
import { 
  HiPlus, 
  HiPencil, 
  HiTrash, 
  HiDocumentText, 
  HiPlay, 
  HiLink, 
  HiChevronUp, 
  HiChevronDown,
  HiArrowLeft
} from 'react-icons/hi';
import toast from 'react-hot-toast';

const API_BASE_URL = 'http://localhost:8080/api';

const CourseContentManager = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentMaterial, setCurrentMaterial] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    materialType: 'VIDEO',
    fileUrl: '',
    orderIndex: 0
  });

  useEffect(() => {
    fetchCourseDetails();
  }, [courseId]);

  const fetchCourseDetails = async () => {
    try {
      const [courseData, materialsData] = await Promise.all([
        courseService.getCourseById(courseId),
        materialService.getMaterialsByCourse(courseId)
      ]);
      setCourse(courseData);
      setMaterials(materialsData.sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0)));
    } catch (err) {
      toast.error('Failed to load course details');
    } finally {
      setLoading(false);
    }
  };

  const getYouTubeId = (url) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const handleOpenModal = (material = null) => {
    if (material) {
      setCurrentMaterial(material);
      setFormData({
        title: material.title,
        description: material.description || '',
        materialType: material.materialType,
        fileUrl: material.fileUrl,
        orderIndex: material.orderIndex || 0
      });
    } else {
      setCurrentMaterial(null);
      setFormData({
        title: '',
        description: '',
        materialType: 'VIDEO',
        fileUrl: '',
        orderIndex: materials.length
      });
    }
    setSelectedFile(null);
    setIsModalOpen(true);
  };

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);
    let finalFileUrl = formData.fileUrl;

    try {
      // If a new PDF file is selected, upload it first
      if (formData.materialType === 'PDF' && selectedFile) {
        const uploadRes = await materialService.uploadFile(selectedFile, 'course-material');
        finalFileUrl = uploadRes.data.url;
      }

      const materialData = {
        ...formData,
        fileUrl: finalFileUrl,
        courseId: parseInt(courseId)
      };

      if (currentMaterial) {
        await materialService.updateMaterial(currentMaterial.id, materialData);
        toast.success('Material updated successfully');
      } else {
        await materialService.createMaterial(materialData);
        toast.success('Material added successfully');
      }

      setIsModalOpen(false);
      fetchCourseDetails();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this material?')) {
      try {
        await materialService.deleteMaterial(id);
        toast.success('Material deleted');
        fetchCourseDetails();
      } catch (err) {
        toast.error('Delete failed');
      }
    }
  };

  const moveMaterial = async (index, direction) => {
    const newMaterials = [...materials];
    const targetIndex = index + direction;
    
    if (targetIndex < 0 || targetIndex >= newMaterials.length) return;
    
    // Swap
    const temp = newMaterials[index];
    newMaterials[index] = newMaterials[targetIndex];
    newMaterials[targetIndex] = temp;
    
    // Update orderIndex
    try {
      await Promise.all(newMaterials.map((m, i) => 
        materialService.updateMaterial(m.id, { ...m, orderIndex: i, courseId: parseInt(courseId) })
      ));
      fetchCourseDetails();
    } catch (err) {
      toast.error('Failed to update order');
    }
  };

  if (loading) return <Loader className="min-h-[400px]" />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/teacher/content')}
            className="p-2 text-dark-400 hover:text-white hover:bg-dark-800 rounded-lg transition-colors"
          >
            <HiArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-white">{course?.title} - Content</h1>
            <p className="text-dark-400">Manage learning materials for this course</p>
          </div>
        </div>
        <Button onClick={() => handleOpenModal()} className="flex items-center gap-2">
          <HiPlus className="w-5 h-5" />
          Add Material
        </Button>
      </div>

      <div className="space-y-4">
        {materials.length === 0 ? (
          <Card className="p-12 text-center">
            <HiDocumentText className="w-16 h-16 text-dark-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">No materials yet</h3>
            <p className="text-dark-400 mb-6">Start building your course by adding videos, PDFs, or links.</p>
            <Button onClick={() => handleOpenModal()}>Add Your First Material</Button>
          </Card>
        ) : (
          materials.map((material, index) => (
            <Card key={material.id} className="p-0 overflow-hidden">
              <div className="p-4 flex items-center gap-4">
                <div className="flex flex-col gap-1">
                  <button 
                    disabled={index === 0}
                    onClick={() => moveMaterial(index, -1)}
                    className="p-1 text-dark-400 hover:text-primary-400 disabled:opacity-30"
                  >
                    <HiChevronUp className="w-5 h-5" />
                  </button>
                  <button 
                    disabled={index === materials.length - 1}
                    onClick={() => moveMaterial(index, 1)}
                    className="p-1 text-dark-400 hover:text-primary-400 disabled:opacity-30"
                  >
                    <HiChevronDown className="w-5 h-5" />
                  </button>
                </div>
                
                <div 
                  className={`w-12 h-12 rounded-lg flex items-center justify-center cursor-pointer transition-transform hover:scale-105 ${
                    material.materialType === 'VIDEO' ? 'bg-red-500/10 text-red-500' :
                    material.materialType === 'PDF' ? 'bg-primary-500/10 text-primary-500' :
                    'bg-green-500/10 text-green-500'
                  }`}
                  onClick={() => material.materialType === 'VIDEO' && setExpandedId(expandedId === material.id ? null : material.id)}
                >
                  {material.materialType === 'VIDEO' ? <HiPlay className="w-6 h-6" /> :
                   material.materialType === 'PDF' ? <HiDocumentText className="w-6 h-6" /> :
                   <HiLink className="w-6 h-6" />}
                </div>

                <div 
                  className="flex-1 min-w-0 cursor-pointer"
                  onClick={() => material.materialType === 'VIDEO' && setExpandedId(expandedId === material.id ? null : material.id)}
                >
                  <h3 className="text-lg font-bold text-white truncate">{material.title}</h3>
                  <p className="text-sm text-dark-400 truncate">{material.description || 'No description'}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handleOpenModal(material)}
                    className="p-2 text-dark-400 hover:text-primary-400 hover:bg-dark-700 rounded-lg transition-colors"
                  >
                    <HiPencil className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => handleDelete(material.id)}
                    className="p-2 text-dark-400 hover:text-red-400 hover:bg-dark-700 rounded-lg transition-colors"
                  >
                    <HiTrash className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Video Preview Area */}
              {expandedId === material.id && material.materialType === 'VIDEO' && (
                <div className="border-t border-dark-700 bg-black animate-slide-down">
                  <div className="aspect-video w-full max-w-4xl mx-auto shadow-2xl">
                    {getYouTubeId(material.fileUrl) ? (
                      <iframe 
                        src={`https://www.youtube.com/embed/${getYouTubeId(material.fileUrl)}?autoplay=1`}
                        className="w-full h-full"
                        title={material.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      ></iframe>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-dark-400 p-8">
                        <p>Invalid YouTube URL: {material.fileUrl}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </Card>
          ))
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={currentMaterial ? 'Edit Material' : 'Add New Material'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. Introduction Video"
            required
          />
          
          <div>
            <label className="label">Material Type</label>
            <select
              className="input text-white"
              value={formData.materialType}
              onChange={(e) => setFormData({ ...formData, materialType: e.target.value, fileUrl: '' })}
            >
              <option value="VIDEO">YouTube Video</option>
              <option value="PDF">PDF Document</option>
              <option value="LINK">External Link</option>
            </select>
          </div>

          {formData.materialType === 'PDF' ? (
            <div>
              <label className="label">Upload PDF</label>
              <input 
                type="file" 
                accept=".pdf" 
                onChange={handleFileChange}
                className="input w-full p-2 text-dark-400"
              />
              {formData.fileUrl && !selectedFile && (
                <p className="mt-2 text-xs text-primary-400">Current file: {formData.fileUrl.split('/').pop()}</p>
              )}
            </div>
          ) : (
            <Input
              label={formData.materialType === 'VIDEO' ? "YouTube URL" : "URL"}
              value={formData.fileUrl}
              onChange={(e) => setFormData({ ...formData, fileUrl: e.target.value })}
              placeholder={formData.materialType === 'VIDEO' ? "https://www.youtube.com/watch?v=..." : "https://example.com/resource"}
              required
            />
          )}

          <div>
            <label className="label">Description (Optional)</label>
            <textarea
              className="input min-h-[100px]"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Provide a brief context for this material..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={uploading}>
              {currentMaterial ? 'Update' : 'Add'} Material
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CourseContentManager;
