import api from './axios.js';

const getMyServiceHistory = () => api.get('/history/my');
const getInvoice = (requestId) => api.get(`/invoices/${requestId}`);
const createReview = (reviewData) => api.post('/reviews', reviewData);
const getPartnerReviews = (partnerId) => api.get(`/reviews/partner/${partnerId}`);
const createComplaint = (complaintData) => api.post('/complaints', complaintData);

export {
  createComplaint,
  createReview,
  getInvoice,
  getMyServiceHistory,
  getPartnerReviews,
};
