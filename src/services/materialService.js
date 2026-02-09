import api from './api';

const materialService = {
  getMaterialsByCourse: async (courseId) => {
    const response = await api.get(`/courses/${courseId}/materials`);
    return response.data;
  },

  getMaterial: async (id) => {
    const response = await api.get(`/materials/${id}`);
    return response.data;
  },

  createMaterial: async (data) => {
    const response = await api.post('/materials', data);
    return response.data;
  },

  updateMaterial: async (id, data) => {
    const response = await api.put(`/materials/${id}`, data);
    return response.data;
  },

  deleteMaterial: async (id) => {
    const response = await api.delete(`/materials/${id}`);
    return response.data;
  },

  uploadFile: async (file, type) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);
    const response = await api.post('/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};

export default materialService;
