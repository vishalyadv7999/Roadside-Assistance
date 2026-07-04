import api from './axios.js';

const getAdminUsers = () => api.get('/admin/users');
const getAdminPartners = () => api.get('/admin/partners');
const verifyAdminPartner = (partnerId) => api.put(`/admin/partners/${partnerId}/verify`);
const rejectAdminPartner = (partnerId) => api.put(`/admin/partners/${partnerId}/reject`);
const getAdminRequests = () => api.get('/admin/requests');
const getAdminReports = () => api.get('/admin/reports');
const getAdminLiveRequests = () => api.get('/admin/live-requests');
const getAdminComplaints = () => api.get('/admin/complaints');

export {
  getAdminComplaints,
  getAdminLiveRequests,
  getAdminPartners,
  getAdminReports,
  getAdminRequests,
  getAdminUsers,
  rejectAdminPartner,
  verifyAdminPartner,
};
