import api from './axios.js';

const createRequest = (requestData) => api.post('/requests', requestData);
const getMyRequests = () => api.get('/requests/my');
const getPartnerJobs = () => api.get('/requests/partner/jobs');
const getRequest = (requestId) => api.get(`/requests/${requestId}`);
const assignRequestPartner = (requestId, partnerId) => api.put(`/requests/${requestId}/assign/${partnerId}`);
const cancelRequest = (requestId) => api.put(`/requests/${requestId}/cancel`);
const acceptRequest = (requestId) => api.put(`/requests/${requestId}/accept`);
const rejectRequest = (requestId) => api.put(`/requests/${requestId}/reject`);
const updateRequestStatus = (requestId, status) => api.put(`/requests/${requestId}/status`, { status });
const updateMechanicLocation = (requestId, locationData) => api.put(`/requests/${requestId}/location`, locationData);

export {
  acceptRequest,
  assignRequestPartner,
  cancelRequest,
  createRequest,
  getMyRequests,
  getPartnerJobs,
  getRequest,
  rejectRequest,
  updateMechanicLocation,
  updateRequestStatus,
};
