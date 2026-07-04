import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getRequest } from '../api/requestApi.js';
import RequestStatusBadge from '../components/RequestStatusBadge.jsx';
import { getServiceTypeLabel } from '../utils/requests.js';

function RequestConfirmation() {
  const { id } = useParams();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadRequest = async () => {
      try {
        setLoading(true);
        const { data } = await getRequest(id);
        setRequest(data.request);
      } catch (requestError) {
        setError(requestError.response?.data?.message || 'Could not load request.');
      } finally {
        setLoading(false);
      }
    };

    loadRequest();
  }, [id]);

  if (loading) {
    return (
      <section className="panel panel-pad">
        <p className="text-sm text-slate-600">Loading request confirmation...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="alert-error p-6">
        {error}
      </section>
    );
  }

  return (
    <section className="panel panel-pad">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="eyebrow">Request submitted</p>
          <h1 className="page-title mt-2">Help request received</h1>
          <p className="muted-copy mt-2">Your request is saved. Choose a verified nearby partner next.</p>
        </div>
        <RequestStatusBadge status={request.status} />
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-slate-200 p-4">
          <p className="text-sm font-medium text-slate-600">Service</p>
          <p className="mt-1 font-semibold text-slate-950">{getServiceTypeLabel(request.serviceType)}</p>
        </div>
        <div className="rounded-lg border border-slate-200 p-4">
          <p className="text-sm font-medium text-slate-600">Vehicle</p>
          <p className="mt-1 font-semibold text-slate-950">
            {request.vehicle?.registrationNumber} - {request.vehicle?.brand} {request.vehicle?.model}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 p-4 md:col-span-2">
          <p className="text-sm font-medium text-slate-600">Location</p>
          <p className="mt-1 font-semibold text-slate-950">
            {request.address}, {request.city}
          </p>
          {request.latitude !== null && request.longitude !== null && (
            <p className="mt-1 text-sm text-slate-600">
              {request.latitude}, {request.longitude}
            </p>
          )}
        </div>
      </div>

      {request.description && (
        <div className="mt-4 rounded-lg border border-slate-200 p-4">
          <p className="text-sm font-medium text-slate-600">Description</p>
          <p className="mt-1 text-sm text-slate-700">{request.description}</p>
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link
          to={`/user/requests/${id}/nearby`}
          className="btn-primary"
        >
          Find nearby mechanics
        </Link>
        <Link
          to="/user/requests"
          className="btn-secondary"
        >
          View My Requests
        </Link>
        <Link
          to="/user/dashboard"
          className="btn-secondary"
        >
          Back to dashboard
        </Link>
      </div>
    </section>
  );
}

export default RequestConfirmation;
