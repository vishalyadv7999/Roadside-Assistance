import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { createComplaint, createReview, getMyServiceHistory } from '../api/postServiceApi.js';
import ComplaintForm from '../components/ComplaintForm.jsx';
import RequestStatusBadge from '../components/RequestStatusBadge.jsx';
import ReviewForm from '../components/ReviewForm.jsx';
import { getServiceTypeLabel } from '../utils/requests.js';

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const formatDate = (value) => (value ? new Date(value).toLocaleDateString() : 'Not available');

function ServiceHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadHistory = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const { data } = await getMyServiceHistory();
      setHistory(data.history);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load service history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleReviewSubmit = async (request, formData) => {
    setActionId(`${request._id}-review`);
    setError('');
    setMessage('');

    try {
      const { data } = await createReview({
        request: request._id,
        rating: formData.rating,
        comment: formData.comment,
      });
      setHistory((current) =>
        current.map((item) => (item._id === request._id ? { ...item, review: data.review } : item)),
      );
      setMessage('Review submitted successfully.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not submit review.');
    } finally {
      setActionId('');
    }
  };

  const handleComplaintSubmit = async (request, formData, resetForm) => {
    setActionId(`${request._id}-complaint`);
    setError('');
    setMessage('');

    try {
      const { data } = await createComplaint({
        request: request._id,
        subject: formData.subject,
        description: formData.description,
      });
      setHistory((current) =>
        current.map((item) =>
          item._id === request._id
            ? { ...item, complaints: [...(item.complaints || []), data.complaint] }
            : item,
        ),
      );
      resetForm();
      setMessage('Complaint submitted successfully.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not submit complaint.');
    } finally {
      setActionId('');
    }
  };

  if (loading) {
    return (
      <section className="panel panel-pad">
        <p className="text-sm text-slate-600">Loading service history...</p>
      </section>
    );
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="eyebrow">After service</p>
          <h1 className="page-title mt-2">Service history</h1>
          <p className="muted-copy mt-1">Invoices, ratings, and complaints for completed assistance requests.</p>
        </div>
        <Link
          to="/user/requests"
          className="btn-secondary"
        >
          My Requests
        </Link>
      </div>

      {error && (
        <div className="alert-error">
          {error}
        </div>
      )}
      {message && (
        <div className="alert-success">
          {message}
        </div>
      )}

      {history.length === 0 ? (
        <div className="empty-state">
          <h2 className="text-lg font-bold text-slate-950">No completed services yet</h2>
          <p className="muted-copy mt-2">Completed assistance requests will appear here with invoices and feedback forms.</p>
        </div>
      ) : (
        <div className="grid gap-5">
          {history.map((request) => (
            <article key={request._id} className="panel panel-pad">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-slate-950">{getServiceTypeLabel(request.serviceType)}</h2>
                    <RequestStatusBadge status={request.status} />
                  </div>
                  <p className="mt-2 text-sm text-slate-600">
                    {request.vehicle?.registrationNumber} - {request.vehicle?.brand} {request.vehicle?.model}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    {request.address}, {request.city}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    Partner: {request.assignedPartner?.name || 'Not assigned'} | Date: {formatDate(request.updatedAt)}
                  </p>
                  <p className="mt-2 text-sm font-semibold text-slate-950">
                    {currencyFormatter.format(request.price || 0)}
                  </p>
                </div>
                <Link
                  to={`/user/invoices/${request._id}`}
                  className="btn-primary"
                >
                  View Invoice
                </Link>
              </div>

              <div className="mt-5 grid gap-4 lg:grid-cols-2">
                <ReviewForm
                  disabled={actionId === `${request._id}-review`}
                  existingReview={request.review}
                  onSubmit={(formData) => handleReviewSubmit(request, formData)}
                />
                <div className="space-y-3">
                  <ComplaintForm
                    disabled={actionId === `${request._id}-complaint`}
                    onSubmit={(formData, resetForm) => handleComplaintSubmit(request, formData, resetForm)}
                  />
                  {request.complaints?.length > 0 && (
                    <div className="rounded-lg border border-slate-200 p-4">
                      <p className="text-sm font-semibold text-slate-950">Submitted complaints</p>
                      <div className="mt-2 space-y-2">
                        {request.complaints.map((complaint) => (
                          <p key={complaint._id} className="text-sm text-slate-600">
                            {complaint.subject} - {complaint.status.replace('_', ' ')}
                          </p>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default ServiceHistory;
