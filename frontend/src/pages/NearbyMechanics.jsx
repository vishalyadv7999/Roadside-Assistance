import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getNearbyPartners } from '../api/partnerApi.js';
import { assignRequestPartner, getRequest } from '../api/requestApi.js';
import { getServiceTypeLabel } from '../utils/requests.js';

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});
const canAssignPartner = (status) => ['pending', 'assigned'].includes(status);

function NearbyMechanics() {
  const { id } = useParams();
  const [request, setRequest] = useState(null);
  const [mechanics, setMechanics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookingMessage, setBookingMessage] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [bookingPartnerId, setBookingPartnerId] = useState('');

  useEffect(() => {
    const loadNearbyMechanics = async () => {
      try {
        setLoading(true);
        setError('');

        const { data: requestData } = await getRequest(id);
        const currentRequest = requestData.request;
        setRequest(currentRequest);

        const params = {
          serviceType: currentRequest.serviceType,
          city: currentRequest.city,
        };

        if (currentRequest.latitude !== null && currentRequest.latitude !== undefined) {
          params.latitude = currentRequest.latitude;
        }

        if (currentRequest.longitude !== null && currentRequest.longitude !== undefined) {
          params.longitude = currentRequest.longitude;
        }

        const { data: nearbyData } = await getNearbyPartners(params);
        setMechanics(nearbyData.partners || []);
      } catch (requestError) {
        setError(requestError.response?.data?.message || 'Could not load nearby mechanics.');
      } finally {
        setLoading(false);
      }
    };

    loadNearbyMechanics();
  }, [id]);

  const handleBook = async (mechanic) => {
    try {
      setBookingPartnerId(mechanic.partnerId);
      setBookingError('');
      setBookingMessage('');
      const { data } = await assignRequestPartner(id, mechanic.partnerId);
      setRequest(data.request);
      setBookingMessage(`${mechanic.businessName} assigned successfully. Waiting for partner response.`);
    } catch (requestError) {
      setBookingError(requestError.response?.data?.message || 'Could not assign this partner.');
    } finally {
      setBookingPartnerId('');
    }
  };

  if (loading) {
    return (
      <section className="panel panel-pad">
        <p className="text-sm text-slate-600">Finding nearby mechanics...</p>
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
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="eyebrow">Verified nearby help</p>
          <h1 className="page-title mt-2">
            {getServiceTypeLabel(request.serviceType)} in {request.city}
          </h1>
          <p className="muted-copy mt-2">
            Compare available partners by price, rating, phone, and estimated arrival before booking.
          </p>
        </div>
        <Link
          to={`/user/requests/${id}/confirmation`}
          className="btn-secondary"
        >
          Request Details
        </Link>
      </div>

      {bookingMessage && (
        <div className="mt-5 rounded-md border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-medium text-teal-800">
          {bookingMessage}
        </div>
      )}
      {bookingError && (
        <div className="alert-error mt-5">
          {bookingError}
        </div>
      )}

      {mechanics.length === 0 ? (
        <div className="empty-state mt-6">
          <h2 className="text-lg font-bold text-slate-950">No matching mechanics found</h2>
          <p className="muted-copy mx-auto mt-2 max-w-lg">
            No verified and available partner is offering {getServiceTypeLabel(request.serviceType)} in {request.city}
            right now.
          </p>
          <div className="mt-4 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/user/request-assistance"
              className="btn-primary"
            >
              Create Another Request
            </Link>
            <Link
              to="/user/requests"
              className="btn-secondary"
            >
              View My Requests
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {mechanics.map((mechanic) => (
            <article key={mechanic.partnerId} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-200 hover:shadow-md">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-slate-950">{mechanic.businessName}</h2>
                  <p className="mt-1 text-sm text-slate-600">
                    {mechanic.ownerName} - {mechanic.city}
                  </p>
                </div>
                <span className="inline-flex w-fit rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700 ring-1 ring-green-200">
                  Available
                </span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Service</p>
                  <p className="mt-1 text-sm font-semibold text-slate-950">
                    {getServiceTypeLabel(request.serviceType)}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Price</p>
                  <p className="mt-1 text-sm font-semibold text-slate-950">
                    {currencyFormatter.format(mechanic.selectedServicePrice)}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Rating</p>
                  <p className="mt-1 text-sm font-semibold text-slate-950">
                    {mechanic.rating.toFixed(1)} / 5 ({mechanic.totalJobs} jobs)
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Arrival</p>
                  <p className="mt-1 text-sm font-semibold text-slate-950">{mechanic.estimatedArrivalTime}</p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Distance</p>
                  <p className="mt-1 text-sm font-semibold text-slate-950">{mechanic.distance}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <a className="text-sm font-bold text-teal-700 hover:text-teal-800" href={`tel:${mechanic.phone}`}>
                  {mechanic.phone}
                </a>
                {request.assignedPartner?._id === mechanic.userId || request.assignedPartner === mechanic.userId ? (
                  <span className="rounded-md bg-teal-50 px-4 py-2.5 text-center text-sm font-bold text-teal-700 ring-1 ring-teal-200">
                    Assigned
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleBook(mechanic)}
                    disabled={bookingPartnerId === mechanic.partnerId || !canAssignPartner(request.status)}
                    className="btn-primary"
                  >
                    {bookingPartnerId === mechanic.partnerId ? 'Booking...' : 'Book'}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default NearbyMechanics;
