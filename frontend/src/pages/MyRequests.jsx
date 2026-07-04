import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { cancelRequest, getMyRequests } from '../api/requestApi.js';
import RequestStatusBadge from '../components/RequestStatusBadge.jsx';
import { getServiceTypeLabel } from '../utils/requests.js';

const canCancel = (status) => ['pending', 'assigned'].includes(status);
const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

function MyRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState('');

  const loadRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const { data } = await getMyRequests();
      setRequests(data.requests);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load requests.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleCancel = async (request) => {
    const confirmed = window.confirm('Cancel this assistance request?');

    if (!confirmed) {
      return;
    }

    try {
      setCancellingId(request._id);
      setError('');
      const { data } = await cancelRequest(request._id);
      setRequests((current) =>
        current.map((item) => (item._id === request._id ? data.request : item)),
      );
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not cancel request.');
    } finally {
      setCancellingId('');
    }
  };

  if (loading) {
    return (
      <section className="panel panel-pad">
        <p className="text-sm text-slate-600">Loading requests...</p>
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="eyebrow">Service tracking</p>
          <h1 className="page-title mt-2">My requests</h1>
          <p className="muted-copy mt-1">Track partner assignment, price, location, and completion status.</p>
        </div>
        <Link
          to="/user/request-assistance"
          className="btn-danger"
        >
          Request help
        </Link>
      </div>

      {error && (
        <div className="alert-error">
          {error}
        </div>
      )}

      {requests.length === 0 ? (
        <div className="empty-state">
          <h2 className="text-lg font-bold text-slate-950">No assistance requests yet</h2>
          <p className="muted-copy mt-2">When you need help, create a request and come back here to track it.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {requests.map((request) => (
            <article key={request._id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-slate-950">
                      {getServiceTypeLabel(request.serviceType)}
                    </h2>
                    <RequestStatusBadge status={request.status} />
                  </div>
                  <p className="mt-2 text-sm text-slate-600">
                    {request.vehicle?.registrationNumber} - {request.vehicle?.brand} {request.vehicle?.model}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    {request.address}, {request.city}
                  </p>
                  <div className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                    <p>
                      <span className="font-medium text-slate-700">Assigned partner:</span>{' '}
                      {request.assignedPartner?.name || 'Not assigned yet'}
                    </p>
                    <p>
                      <span className="font-medium text-slate-700">Price:</span>{' '}
                      {request.price > 0 ? currencyFormatter.format(request.price) : 'Not set'}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col gap-2 sm:min-w-36">
                  {['accepted', 'on_the_way', 'in_progress', 'completed'].includes(request.status) && (
                    <Link
                      to={`/user/requests/${request._id}/tracking`}
                      className="btn-primary px-3 py-2"
                    >
                      Track
                    </Link>
                  )}
                  {request.status === 'completed' && (
                    <Link
                      to={`/user/invoices/${request._id}`}
                      className="btn-secondary px-3 py-2"
                    >
                      Invoice
                    </Link>
                  )}
                  {canCancel(request.status) && (
                  <button
                    type="button"
                    onClick={() => handleCancel(request)}
                    disabled={cancellingId === request._id}
                    className="rounded-md border border-red-200 px-3 py-2 text-sm font-bold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {cancellingId === request._id ? 'Cancelling...' : 'Cancel'}
                  </button>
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

export default MyRequests;
