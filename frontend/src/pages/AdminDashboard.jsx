import { useCallback, useEffect, useState } from 'react';
import {
  getAdminComplaints,
  getAdminLiveRequests,
  getAdminPartners,
  getAdminReports,
  getAdminRequests,
  getAdminUsers,
  rejectAdminPartner,
  verifyAdminPartner,
} from '../api/adminApi.js';
import RequestStatusBadge from '../components/RequestStatusBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import {
  getAvailabilityLabel,
  getPartnerServiceTypeLabel,
  getVerificationLabel,
} from '../utils/partners.js';
import { getServiceTypeLabel } from '../utils/requests.js';

const reportLabels = {
  totalUsers: 'Total users',
  totalPartners: 'Total partners',
  verifiedPartners: 'Verified partners',
  pendingPartners: 'Pending partners',
  rejectedPartners: 'Rejected partners',
  totalRequests: 'Total requests',
  completedRequests: 'Completed requests',
  cancelledRequests: 'Cancelled requests',
  activeRequests: 'Active requests',
  averageRating: 'Average rating',
  partnerAcceptanceRate: 'Partner acceptance rate',
};

const reportOrder = [
  'totalUsers',
  'totalPartners',
  'verifiedPartners',
  'pendingPartners',
  'rejectedPartners',
  'totalRequests',
  'completedRequests',
  'cancelledRequests',
  'activeRequests',
  'averageRating',
  'partnerAcceptanceRate',
];

const verificationStyles = {
  pending: 'bg-amber-50 text-amber-700 ring-amber-200',
  verified: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  rejected: 'bg-red-50 text-red-700 ring-red-200',
};

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const formatDate = (value) => (value ? new Date(value).toLocaleDateString() : 'Not available');

function VerificationBadge({ status }) {
  return (
    <span
      className={`inline-flex w-fit rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${
        verificationStyles[status] || 'bg-slate-100 text-slate-700 ring-slate-200'
      }`}
    >
      {getVerificationLabel(status)}
    </span>
  );
}

function AdminDashboard() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [partners, setPartners] = useState([]);
  const [requests, setRequests] = useState([]);
  const [liveRequests, setLiveRequests] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [
        usersResult,
        partnersResult,
        requestsResult,
        liveRequestsResult,
        reportsResult,
        complaintsResult,
      ] = await Promise.all([
        getAdminUsers(),
        getAdminPartners(),
        getAdminRequests(),
        getAdminLiveRequests(),
        getAdminReports(),
        getAdminComplaints(),
      ]);

      setUsers(usersResult.data.users);
      setPartners(partnersResult.data.partners);
      setRequests(requestsResult.data.requests);
      setLiveRequests(liveRequestsResult.data.requests);
      setReports(reportsResult.data.reports);
      setComplaints(complaintsResult.data.complaints);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load admin dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handlePartnerVerification = async (partner, action) => {
    setActionId(`${partner._id}-${action}`);
    setError('');
    setMessage('');

    try {
      const { data } =
        action === 'verify'
          ? await verifyAdminPartner(partner._id)
          : await rejectAdminPartner(partner._id);

      setPartners((current) =>
        current.map((item) => (item._id === partner._id ? data.profile : item)),
      );
      setMessage(
        action === 'verify'
          ? 'Partner verified successfully.'
          : 'Partner rejected successfully.',
      );
      const [reportsResult, liveRequestsResult] = await Promise.all([
        getAdminReports(),
        getAdminLiveRequests(),
      ]);
      setReports(reportsResult.data.reports);
      setLiveRequests(liveRequestsResult.data.requests);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not update partner verification.');
    } finally {
      setActionId('');
    }
  };

  if (loading) {
    return (
      <section className="rounded-lg bg-slate-950 p-6 text-white shadow-sm sm:p-8">
        <p className="text-sm text-slate-300">Loading admin dashboard...</p>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-lg bg-slate-950 p-6 text-white shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-teal-200">Admin operations</p>
            <h1 className="mt-2 text-3xl font-black">
              Platform control center{user?.name ? `, ${user.name}` : ''}
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">
              Monitor users, partner verification, service requests, live work, and platform reports.
            </p>
          </div>
          <button
            type="button"
            onClick={loadDashboard}
            className="rounded-md border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/15"
          >
            Refresh
          </button>
        </div>
      </section>

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}
      {message && (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {message}
        </div>
      )}

      <section className="panel panel-pad">
        <h2 className="section-title">Reports</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {reportOrder.map((key) => (
            <div key={key} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-medium text-slate-600">{reportLabels[key]}</p>
              <p className="mt-2 text-2xl font-bold text-slate-950">
                {reports?.[key] ?? 0}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-lg bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-xl font-bold text-slate-950">Users</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="whitespace-nowrap py-3 pr-4">Name</th>
                <th className="whitespace-nowrap px-4 py-3">Email</th>
                <th className="whitespace-nowrap px-4 py-3">Phone</th>
                <th className="whitespace-nowrap px-4 py-3">Role</th>
                <th className="whitespace-nowrap px-4 py-3">Status</th>
                <th className="whitespace-nowrap px-4 py-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((item) => (
                <tr key={item._id}>
                  <td className="whitespace-nowrap py-3 pr-4 font-semibold text-slate-950">{item.name}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">{item.email}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">{item.phone}</td>
                  <td className="whitespace-nowrap px-4 py-3 capitalize text-slate-600">{item.role}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                    {item.isActive ? 'Active' : 'Inactive'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatDate(item.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-lg bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-950">Partners</h2>
            <p className="mt-1 text-sm text-slate-600">Review partner profile details and service coverage.</p>
          </div>
          <p className="text-sm font-semibold text-slate-700">{partners.length} partner profiles</p>
        </div>
        {partners.length === 0 ? (
          <p className="mt-4 rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-600">
            No partner profiles have been created yet.
          </p>
        ) : (
          <div className="mt-4 grid gap-4">
            {partners.map((partner) => (
              <article key={partner._id} className="rounded-lg border border-slate-200 p-4">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-semibold text-slate-950">{partner.businessName}</h3>
                      <VerificationBadge status={partner.verificationStatus} />
                    </div>
                    <p className="mt-2 text-sm text-slate-600">
                      Owner: {partner.ownerName} | Account: {partner.user?.name || 'Unknown'}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {partner.city} | Radius: {partner.serviceRadius} km | Availability:{' '}
                      {getAvailabilityLabel(partner.availability)}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {partner.serviceTypes.map((serviceType) => (
                        <span
                          key={serviceType}
                          className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700 ring-1 ring-teal-200"
                        >
                          {getPartnerServiceTypeLabel(serviceType)}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => handlePartnerVerification(partner, 'verify')}
                      disabled={partner.verificationStatus === 'verified' || actionId === `${partner._id}-verify`}
                      className="rounded-md bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-300"
                    >
                      {actionId === `${partner._id}-verify` ? 'Verifying...' : 'Verify'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePartnerVerification(partner, 'reject')}
                      disabled={partner.verificationStatus === 'rejected' || actionId === `${partner._id}-reject`}
                      className="rounded-md border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {actionId === `${partner._id}-reject` ? 'Rejecting...' : 'Reject'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-lg bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-xl font-bold text-slate-950">Partner verification</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {['pending', 'verified', 'rejected'].map((status) => {
            const statusPartners = partners.filter((partner) => partner.verificationStatus === status);

            return (
              <div key={status} className="rounded-lg border border-slate-200 p-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-semibold text-slate-950">{getVerificationLabel(status)}</h3>
                  <VerificationBadge status={status} />
                </div>
                <p className="mt-2 text-2xl font-bold text-slate-950">{statusPartners.length}</p>
                <div className="mt-3 space-y-2">
                  {statusPartners.slice(0, 4).map((partner) => (
                    <p key={partner._id} className="truncate text-sm text-slate-600">
                      {partner.businessName}
                    </p>
                  ))}
                  {statusPartners.length === 0 && (
                    <p className="text-sm text-slate-500">No partners in this status.</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-lg bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-xl font-bold text-slate-950">Service requests</h2>
        <div className="mt-4 grid gap-4">
          {requests.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-600">
              No service requests yet.
            </p>
          ) : (
            requests.map((request) => (
              <article key={request._id} className="rounded-lg border border-slate-200 p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-950">{getServiceTypeLabel(request.serviceType)}</h3>
                      <RequestStatusBadge status={request.status} />
                    </div>
                    <p className="mt-2 text-sm text-slate-600">
                      Customer: {request.user?.name || 'Unknown'} | Vehicle:{' '}
                      {request.vehicle?.registrationNumber || 'Not available'}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {request.address}, {request.city}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      Partner: {request.assignedPartner?.name || 'Not assigned'}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-slate-950">
                    {request.price > 0 ? currencyFormatter.format(request.price) : 'Price pending'}
                  </p>
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      <section className="rounded-lg bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-xl font-bold text-slate-950">Live requests</h2>
        <div className="mt-4 grid gap-4">
          {liveRequests.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-600">
              No active service requests right now.
            </p>
          ) : (
            liveRequests.map((request) => (
              <article key={request._id} className="rounded-lg border border-slate-200 p-4">
                <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-950">{getServiceTypeLabel(request.serviceType)}</h3>
                      <RequestStatusBadge status={request.status} />
                    </div>
                    <p className="mt-2 text-sm text-slate-600">
                      {request.user?.name || 'Customer'} | {request.address}, {request.city}
                    </p>
                  </div>
                  <p className="text-sm text-slate-600">
                    Mechanic: {request.assignedPartner?.name || 'Waiting for assignment'}
                  </p>
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      <section className="rounded-lg bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-xl font-bold text-slate-950">Complaints</h2>
        <div className="mt-4 grid gap-4">
          {complaints.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-600">
              No complaints submitted yet.
            </p>
          ) : (
            complaints.map((complaint) => (
              <article key={complaint._id} className="rounded-lg border border-slate-200 p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-950">{complaint.subject}</h3>
                      <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold capitalize text-amber-700 ring-1 ring-amber-200">
                        {complaint.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">{complaint.description}</p>
                    <p className="mt-2 text-sm text-slate-600">
                      Customer: {complaint.user?.name || 'Unknown'} | Partner:{' '}
                      {complaint.partner?.name || 'Not assigned'}
                    </p>
                    {complaint.request && (
                      <p className="mt-1 text-sm text-slate-600">
                        Request: {getServiceTypeLabel(complaint.request.serviceType)} |{' '}
                        {complaint.request.address}, {complaint.request.city}
                      </p>
                    )}
                  </div>
                  <p className="text-sm text-slate-500">{formatDate(complaint.createdAt)}</p>
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export default AdminDashboard;
