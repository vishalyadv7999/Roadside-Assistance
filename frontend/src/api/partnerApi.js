import api from './axios.js';

const createPartnerProfile = (profileData) => api.post('/partners/profile', profileData);
const getPartnerProfile = () => api.get('/partners/profile');
const getNearbyPartners = (params) => api.get('/partners/nearby', { params });
const updatePartnerProfile = (profileData) => api.put('/partners/profile', profileData);
const updatePartnerAvailability = (availability) => api.put('/partners/availability', { availability });

export {
  createPartnerProfile,
  getNearbyPartners,
  getPartnerProfile,
  updatePartnerAvailability,
  updatePartnerProfile,
};
