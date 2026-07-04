import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getRequest } from '../api/requestApi.js';
import RequestStatusBadge from '../components/RequestStatusBadge.jsx';
import StatusTimeline from '../components/StatusTimeline.jsx';
import { getServiceTypeLabel } from '../utils/requests.js';

function LiveTracking() {
  const { id } = useParams();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadRequest = useCallback(
    async ({ silent = false } = {}) => {
      try {
        if (silent) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }
        setError('');
        const { data } = await getRequest(id);
        setRequest(data.request);
      } catch (requestError) {
        setError(requestError.response?.data?.message || 'Could not load tracking details.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [id],
  );

  useEffect(() => {
    loadRequest();
    const intervalId = window.setInterval(() => loadRequest({ silent: true }), 10000);

    return () => window.clearInterval(intervalId);
  }, [loadRequest]);

  if (loading) {
    return (
      <section className="panel panel-pad">
        <p className="text-sm text-slate-600">Loading live tracking...</p>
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

  const mechanicLocation = request.mechanicLocation || {};

  return (
    <section className="space-y-6">
      <div className="rounded-lg bg-slate-950 p-6 text-white shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-teal-200">Live tracking</p>
            <h1 className="mt-2 text-3xl font-black">
              {getServiceTypeLabel(request.serviceType)}
            </h1>
            <p className="mt-2 text-sm text-slate-300">
              {request.address}, {request.city}
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:items-end">
            <RequestStatusBadge status={request.status} />
            <button
              type="button"
              onClick={() => loadRequest({ silent: true })}
              disabled={refreshing}
              className="rounded-md border border-white/20 bg-white/10 px-3 py-2 text-sm font-bold text-white hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>
      </div>

      <section className="panel panel-pad">
        <h2 className="text-xl font-bold text-slate-950">Status timeline</h2>
        <div className="mt-4">
          <StatusTimeline status={request.status} />
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="panel panel-pad">
          <h2 className="text-xl font-bold text-slate-950">Assigned mechanic</h2>
          <p className="mt-3 text-sm text-slate-600">
            {request.assignedPartner?.name || 'No mechanic assigned yet'}
          </p>
          {request.assignedPartner?.phone && (
            <a
              className="mt-2 inline-flex text-sm font-bold text-teal-700 hover:text-teal-800"
              href={`tel:${request.assignedPartner.phone}`}
            >
              {request.assignedPartner.phone}
            </a>
          )}
        </div>

        <div className="panel panel-pad">
          <h2 className="text-xl font-bold text-slate-950">Mechanic location</h2>
          {mechanicLocation.latitude !== null && mechanicLocation.latitude !== undefined ? (
            <div className="mt-3 text-sm text-slate-600">
              <p>
                Coordinates: {mechanicLocation.latitude}, {mechanicLocation.longitude}
              </p>
              {mechanicLocation.address && <p className="mt-1">Address: {mechanicLocation.address}</p>}
              {mechanicLocation.updatedAt && (
                <p className="mt-1">Updated: {new Date(mechanicLocation.updatedAt).toLocaleString()}</p>
              )}
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-600">
              Mechanic location will appear here when the partner shares it.
            </p>
          )}
        </div>
      </section>

      <section className="empty-state">
        <h2 className="text-lg font-bold text-slate-950">Map-ready tracking panel</h2>
        <p className="muted-copy mt-2">
          Google Maps integration can plug into this panel using request and mechanic coordinates.
        </p>
      </section>

      <Link
        to="/user/requests"
        className="btn-secondary"
      >
        Back to My Requests
      </Link>
    </section>
  );
}

export default LiveTracking;
