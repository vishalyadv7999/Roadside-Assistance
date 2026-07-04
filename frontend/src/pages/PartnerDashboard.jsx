import { useCallback, useEffect, useState } from 'react';
import {
  createPartnerProfile,
  getPartnerProfile,
  updatePartnerAvailability,
  updatePartnerProfile,
} from '../api/partnerApi.js';
import {
  acceptRequest,
  getPartnerJobs,
  rejectRequest,
  updateMechanicLocation,
  updateRequestStatus,
} from '../api/requestApi.js';
import PartnerProfileForm from '../components/PartnerProfileForm.jsx';
import RequestStatusBadge from '../components/RequestStatusBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import {
  getAvailabilityLabel,
  getPartnerServiceTypeLabel,
  getVerificationLabel,
  partnerServiceTypes,
} from '../utils/partners.js';
import { getServiceTypeLabel, getStatusLabel } from '../utils/requests.js';

const emptyPricing = partnerServiceTypes.reduce((accumulator, serviceType) => {
  accumulator[serviceType.value] = '';
  return accumulator;
}, {});

const initialFormData = {
  businessName: '',
  ownerName: '',
  phone: '',
  city: '',
  serviceRadius: '',
  serviceTypes: [],
  pricing: emptyPricing,
  experience: '',
  documentsText: '',
};

const profileToFormData = (profile) => ({
  businessName: profile.businessName || '',
  ownerName: profile.ownerName || '',
  phone: profile.phone || '',
  city: profile.city || '',
  serviceRadius: profile.serviceRadius || '',
  serviceTypes: profile.serviceTypes || [],
  pricing: {
    ...emptyPricing,
    ...(profile.pricing || {}),
  },
  experience: profile.experience || '',
  documentsText: (profile.documents || []).join('\n'),
});

const formDataToPayload = (formData) => ({
  businessName: formData.businessName,
  ownerName: formData.ownerName,
  phone: formData.phone,
  city: formData.city,
  serviceRadius: formData.serviceRadius,
  serviceTypes: formData.serviceTypes,
  pricing: formData.pricing,
  experience: formData.experience,
  documents: formData.documentsText
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean),
});

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});
const nextStatusActions = {
  accepted: { label: 'Start trip', status: 'on_the_way' },
  on_the_way: { label: 'Start service', status: 'in_progress' },
  in_progress: { label: 'Complete job', status: 'completed' },
};

const getBrowserLocation = () =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Browser location access is not available on this device.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      resolve,
      (locationError) => {
        if (locationError.code === locationError.PERMISSION_DENIED) {
          reject(new Error('Location permission was denied. Allow location access, then try again.'));
          return;
        }

        if (locationError.code === locationError.POSITION_UNAVAILABLE) {
          reject(new Error('Current location is unavailable. Check GPS or network location, then try again.'));
          return;
        }

        if (locationError.code === locationError.TIMEOUT) {
          reject(new Error('Location request timed out. Move to a clearer signal area, then try again.'));
          return;
        }

        reject(new Error('Could not read your current location.'));
      },
      {
        enableHighAccuracy: true,
        maximumAge: 60000,
        timeout: 15000,
      },
    );
  });

const formatCoordinate = (value) => Number(value.toFixed(6));

function PartnerDashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [formData, setFormData] = useState(initialFormData);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUpdatingAvailability, setIsUpdatingAvailability] = useState(false);
  const [jobActionId, setJobActionId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadJobs = useCallback(async () => {
    const { data } = await getPartnerJobs();
    setJobs(data.requests);
  }, []);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        const [profileResult, jobsResult] = await Promise.allSettled([
          getPartnerProfile(),
          getPartnerJobs(),
        ]);

        if (profileResult.status === 'fulfilled') {
          setProfile(profileResult.value.data.profile);
          setFormData(profileToFormData(profileResult.value.data.profile));
        } else if (profileResult.reason.response?.status !== 404) {
          setError(profileResult.reason.response?.data?.message || 'Could not load partner profile.');
        }

        if (jobsResult.status === 'fulfilled') {
          setJobs(jobsResult.value.data.requests);
        } else {
          setError(jobsResult.reason.response?.data?.message || 'Could not load assigned jobs.');
        }
      } catch (requestError) {
        setError(requestError.response?.data?.message || 'Could not load partner dashboard.');
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    if (name.startsWith('pricing.')) {
      const serviceType = name.split('.')[1];
      setFormData((current) => ({
        ...current,
        pricing: {
          ...current.pricing,
          [serviceType]: value,
        },
      }));
      return;
    }

    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleDocumentsChange = (event) => {
    setFormData((current) => ({ ...current, documentsText: event.target.value }));
  };

  const handleServiceTypeChange = (serviceType) => {
    setFormData((current) => ({
      ...current,
      serviceTypes: current.serviceTypes.includes(serviceType)
        ? current.serviceTypes.filter((item) => item !== serviceType)
        : [...current.serviceTypes, serviceType],
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError('');
    setMessage('');

    try {
      const payload = formDataToPayload(formData);
      const { data } = profile
        ? await updatePartnerProfile(payload)
        : await createPartnerProfile(payload);
      setProfile(data.profile);
      setFormData(profileToFormData(data.profile));
      setMessage(profile ? 'Profile updated successfully.' : 'Profile created successfully.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not save partner profile.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAvailabilityToggle = async () => {
    if (!profile) {
      return;
    }

    const nextAvailability = profile.availability === 'available' ? 'unavailable' : 'available';
    setIsUpdatingAvailability(true);
    setError('');
    setMessage('');

    try {
      const { data } = await updatePartnerAvailability(nextAvailability);
      setProfile(data.profile);
      setMessage(`Availability set to ${getAvailabilityLabel(data.profile.availability)}.`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not update availability.');
    } finally {
      setIsUpdatingAvailability(false);
    }
  };

  const handleJobAction = async (job, action) => {
    setJobActionId(`${job._id}-${action}`);
    setError('');
    setMessage('');

    try {
      const { data } = action === 'accept' ? await acceptRequest(job._id) : await rejectRequest(job._id);
      setJobs((current) =>
        action === 'accept'
          ? current.map((item) => (item._id === job._id ? data.request : item))
          : current.filter((item) => item._id !== job._id),
      );
      setMessage(action === 'accept' ? 'Request accepted successfully.' : 'Request rejected successfully.');
      await loadJobs();
    } catch (requestError) {
      setError(requestError.response?.data?.message || `Could not ${action} request.`);
    } finally {
      setJobActionId('');
    }
  };

  const handleStatusUpdate = async (job) => {
    const nextAction = nextStatusActions[job.status];

    if (!nextAction) {
      return;
    }

    setJobActionId(`${job._id}-${nextAction.status}`);
    setError('');
    setMessage('');

    try {
      const { data } = await updateRequestStatus(job._id, nextAction.status);
      setJobs((current) => current.map((item) => (item._id === job._id ? data.request : item)));
      setMessage(`Request status updated to ${getStatusLabel(nextAction.status)}.`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not update request status.');
    } finally {
      setJobActionId('');
    }
  };

  const handleLocationUpdate = async (job) => {
    setJobActionId(`${job._id}-location`);
    setError('');
    setMessage('Requesting your current location...');

    try {
      const position = await getBrowserLocation();
      const latitude = formatCoordinate(position.coords.latitude);
      const longitude = formatCoordinate(position.coords.longitude);
      const { data } = await updateMechanicLocation(job._id, {
        latitude,
        longitude,
        address: `Live GPS location from ${profile?.businessName || 'partner device'}`,
      });
      setJobs((current) => current.map((item) => (item._id === job._id ? data.request : item)));
      setMessage(`Mechanic location updated from browser GPS (${latitude}, ${longitude}).`);
    } catch (requestError) {
      setMessage('');
      setError(requestError.response?.data?.message || requestError.message || 'Could not update mechanic location.');
    } finally {
      setJobActionId('');
    }
  };

  if (loading) {
    return (
      <section className="rounded-lg bg-slate-950 p-6 text-white shadow-sm sm:p-8">
        <p className="text-sm text-slate-300">Loading partner dashboard...</p>
      </section>
    );
  }

  const completedJobs = jobs.filter((job) => job.status === 'completed');

  return (
    <div className="space-y-6">
      <section className="rounded-lg bg-slate-950 p-6 text-white shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-teal-200">Partner workspace</p>
            <h1 className="mt-2 text-3xl font-black">
              Welcome back{user?.name ? `, ${user.name}` : ''}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              Keep your profile, pricing, availability, and assigned jobs accurate for drivers waiting on the road.
            </p>
          </div>
          {profile && (
            <div className="flex flex-col gap-2 sm:items-end">
              <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200">
                Verification: {getVerificationLabel(profile.verificationStatus)}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">
                Availability: {getAvailabilityLabel(profile.availability)}
              </span>
            </div>
          )}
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
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="section-title">Assigned requests</h2>
            <p className="muted-copy mt-1">Accept jobs quickly and keep the customer updated through completion.</p>
          </div>
          <button
            type="button"
            onClick={loadJobs}
            className="btn-secondary px-3 py-2"
          >
            Refresh
          </button>
        </div>

        {jobs.length === 0 ? (
          <div className="empty-state mt-5">
            <h3 className="font-bold text-slate-950">No assigned requests</h3>
            <p className="muted-copy mt-1">New customer assignments will appear here when you are verified and available.</p>
          </div>
        ) : (
          <div className="mt-5 grid gap-4">
            {jobs.map((job) => (
              <article key={job._id} className="rounded-lg border border-slate-200 bg-white p-4">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-semibold text-slate-950">
                        {getServiceTypeLabel(job.serviceType)}
                      </h3>
                      <RequestStatusBadge status={job.status} />
                    </div>
                    <p className="mt-2 text-sm text-slate-600">
                      Customer: {job.user?.name || 'Customer'} {job.user?.phone ? `- ${job.user.phone}` : ''}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      Vehicle: {job.vehicle?.registrationNumber} - {job.vehicle?.brand} {job.vehicle?.model}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      Location: {job.address}, {job.city}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-950">
                      Price: {job.price > 0 ? currencyFormatter.format(job.price) : 'Not set'}
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    {job.status === 'assigned' && (
                      <>
                      <button
                        type="button"
                        onClick={() => handleJobAction(job, 'accept')}
                        disabled={jobActionId === `${job._id}-accept`}
                        className="rounded-md bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-300"
                      >
                        {jobActionId === `${job._id}-accept` ? 'Accepting...' : 'Accept'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleJobAction(job, 'reject')}
                        disabled={jobActionId === `${job._id}-reject`}
                        className="rounded-md border border-red-200 px-4 py-2.5 text-sm font-bold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {jobActionId === `${job._id}-reject` ? 'Rejecting...' : 'Reject'}
                      </button>
                      </>
                    )}
                    {nextStatusActions[job.status] && (
                      <button
                        type="button"
                        onClick={() => handleStatusUpdate(job)}
                        disabled={jobActionId === `${job._id}-${nextStatusActions[job.status].status}`}
                        className="btn-primary"
                      >
                        {jobActionId === `${job._id}-${nextStatusActions[job.status].status}`
                          ? 'Updating...'
                          : nextStatusActions[job.status].label}
                      </button>
                    )}
                    {['accepted', 'on_the_way', 'in_progress'].includes(job.status) && (
                      <button
                        type="button"
                        onClick={() => handleLocationUpdate(job)}
                        disabled={jobActionId === `${job._id}-location`}
                        className="btn-secondary"
                      >
                        {jobActionId === `${job._id}-location` ? 'Updating...' : 'Update Location'}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {!profile && (
        <section className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center">
          <h2 className="text-lg font-semibold text-slate-950">Create Profile</h2>
          <p className="mt-2 text-sm text-slate-600">
            Create your partner profile before accepting mechanic or towing jobs.
          </p>
        </section>
      )}

      {profile && profile.verificationStatus !== 'verified' && (
        <section className="rounded-lg border border-amber-200 bg-amber-50 p-4">
          <h2 className="font-semibold text-amber-800">Waiting for admin verification</h2>
          <p className="mt-1 text-sm text-amber-700">
            You cannot receive jobs until your profile is verified by an admin.
          </p>
        </section>
      )}

      {profile && (
        <section className="grid gap-4 md:grid-cols-4">
          <div className="rounded-lg bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <p className="text-sm font-medium text-slate-600">Rating</p>
            <p className="mt-2 text-2xl font-bold text-slate-950">{profile.rating.toFixed(1)}</p>
          </div>
          <div className="rounded-lg bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <p className="text-sm font-medium text-slate-600">Total jobs</p>
            <p className="mt-2 text-2xl font-bold text-slate-950">{profile.totalJobs}</p>
          </div>
          <div className="rounded-lg bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <p className="text-sm font-medium text-slate-600">Job history</p>
            <p className="mt-2 text-2xl font-bold text-slate-950">{completedJobs.length}</p>
            <p className="mt-1 text-sm text-slate-500">Completed jobs</p>
          </div>
          <div className="rounded-lg bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <p className="text-sm font-medium text-slate-600">Earnings</p>
            <p className="mt-2 text-sm text-slate-500">Earnings summary will appear here.</p>
          </div>
        </section>
      )}

      {profile && (
        <section className="rounded-lg bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h2 className="text-xl font-bold text-slate-950">Completed jobs</h2>
          {completedJobs.length === 0 ? (
            <p className="mt-3 rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-600">
              Completed service jobs will appear here.
            </p>
          ) : (
            <div className="mt-4 grid gap-3">
              {completedJobs.map((job) => (
                <article key={job._id} className="rounded-lg border border-slate-200 p-4">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h3 className="font-semibold text-slate-950">{getServiceTypeLabel(job.serviceType)}</h3>
                      <p className="mt-1 text-sm text-slate-600">
                        Customer: {job.user?.name || 'Customer'} | {job.address}, {job.city}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-slate-950">
                      {job.price > 0 ? currencyFormatter.format(job.price) : 'Price not set'}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {profile && (
        <section className="rounded-lg bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-950">Availability</h2>
              <p className="mt-1 text-sm text-slate-600">
                Verified partners can mark themselves available for incoming jobs.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAvailabilityToggle}
              disabled={isUpdatingAvailability}
              className="rounded-md bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {isUpdatingAvailability
                ? 'Updating...'
                : profile.availability === 'available'
                  ? 'Set Unavailable'
                  : 'Set Available'}
            </button>
          </div>
        </section>
      )}

      {profile && (
        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h2 className="text-xl font-bold text-slate-950">Service offerings</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {profile.serviceTypes.map((serviceType) => (
                <span
                  key={serviceType}
                  className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700 ring-1 ring-teal-200"
                >
                  {getPartnerServiceTypeLabel(serviceType)}
                </span>
              ))}
            </div>
          </div>
          <div className="rounded-lg bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h2 className="text-xl font-bold text-slate-950">Pricing</h2>
            <div className="mt-4 grid gap-2">
              {profile.serviceTypes.map((serviceType) => (
                <div key={serviceType} className="flex justify-between gap-4 text-sm">
                  <span className="text-slate-600">{getPartnerServiceTypeLabel(serviceType)}</span>
                  <span className="font-semibold text-slate-950">
                    {profile.pricing?.[serviceType] || 0}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="rounded-lg bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-950">
            {profile ? 'Update Partner Profile' : 'Create Partner Profile'}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Keep business, service, and pricing details accurate for admin review.
          </p>
        </div>
        <PartnerProfileForm
          error=""
          formData={formData}
          isSubmitting={isSubmitting}
          mode={profile ? 'update' : 'create'}
          onChange={handleChange}
          onDocumentsChange={handleDocumentsChange}
          onServiceTypeChange={handleServiceTypeChange}
          onSubmit={handleSubmit}
        />
      </section>
    </div>
  );
}

export default PartnerDashboard;
