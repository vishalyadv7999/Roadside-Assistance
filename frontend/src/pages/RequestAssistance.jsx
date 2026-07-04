import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createRequest } from '../api/requestApi.js';
import { getMyVehicles } from '../api/vehicleApi.js';
import { serviceTypes } from '../utils/requests.js';

const initialFormData = {
  vehicle: '',
  serviceType: '',
  address: '',
  city: '',
  latitude: '',
  longitude: '',
  description: '',
};

function RequestAssistance() {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [formData, setFormData] = useState(initialFormData);
  const [loadingVehicles, setLoadingVehicles] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadVehicles = async () => {
      try {
        setLoadingVehicles(true);
        const { data } = await getMyVehicles();
        setVehicles(data.vehicles);
        setFormData((current) => ({
          ...current,
          vehicle: current.vehicle || data.vehicles[0]?._id || '',
        }));
      } catch (requestError) {
        setError(requestError.response?.data?.message || 'Could not load vehicles.');
      } finally {
        setLoadingVehicles(false);
      }
    };

    loadVehicles();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setError('Browser geolocation is not available.');
      return;
    }

    setIsLocating(true);
    setError('');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData((current) => ({
          ...current,
          latitude: String(position.coords.latitude),
          longitude: String(position.coords.longitude),
        }));
        setIsLocating(false);
      },
      () => {
        setError('Could not read your location. You can enter coordinates manually.');
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const { data } = await createRequest(formData);
      navigate(`/user/requests/${data.request._id}/nearby`, { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not submit request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loadingVehicles) {
    return (
      <section className="panel panel-pad">
        <p className="text-sm text-slate-600">Loading your saved vehicles...</p>
      </section>
    );
  }

  return (
    <section className="panel panel-pad">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Emergency request</p>
          <h1 className="page-title mt-2">Request roadside assistance</h1>
          <p className="muted-copy mt-2">
            Choose the vehicle, issue, and pickup location. You will see matching verified partners next.
          </p>
        </div>
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm font-bold text-red-700 ring-1 ring-red-100">
          Share the safest reachable location.
        </div>
      </div>

      {vehicles.length === 0 ? (
        <div className="empty-state">
          <h2 className="text-lg font-bold text-slate-950">Add a vehicle first</h2>
          <p className="muted-copy mt-2">A saved vehicle is required before creating a request.</p>
          <Link
            to="/user/vehicles/add"
            className="btn-primary mt-4"
          >
            Add Vehicle
          </Link>
        </div>
      ) : (
        <form className="space-y-4" onSubmit={handleSubmit}>
          {error && (
            <div className="alert-error">
              {error}
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="field-label">Vehicle</span>
              <select
                name="vehicle"
                value={formData.vehicle}
                onChange={handleChange}
                className="field-control"
                required
              >
                {vehicles.map((vehicle) => (
                  <option key={vehicle._id} value={vehicle._id}>
                    {vehicle.registrationNumber} - {vehicle.brand} {vehicle.model}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="field-label">Service type</span>
              <select
                name="serviceType"
                value={formData.serviceType}
                onChange={handleChange}
                className="field-control"
                required
              >
                <option value="">Select service type</option>
                {serviceTypes.map((serviceType) => (
                  <option key={serviceType.value} value={serviceType.value}>
                    {serviceType.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="field-label">Address or landmark</span>
              <input
                name="address"
                type="text"
                value={formData.address}
                onChange={handleChange}
                className="field-control"
                placeholder="Street, landmark, or pickup point"
                required
              />
            </label>
            <label className="block">
              <span className="field-label">City</span>
              <input
                name="city"
                type="text"
                value={formData.city}
                onChange={handleChange}
                className="field-control"
                placeholder="Ghaziabad"
                required
              />
            </label>
          </div>

          <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
            <label className="block">
              <span className="field-label">Latitude</span>
              <input
                name="latitude"
                type="number"
                step="any"
                value={formData.latitude}
                onChange={handleChange}
                className="field-control"
                placeholder="Optional"
              />
            </label>
            <label className="block">
              <span className="field-label">Longitude</span>
              <input
                name="longitude"
                type="number"
                step="any"
                value={formData.longitude}
                onChange={handleChange}
                className="field-control"
                placeholder="Optional"
              />
            </label>
            <button
              type="button"
              onClick={handleUseLocation}
              disabled={isLocating}
              className="btn-secondary"
            >
              {isLocating ? 'Locating...' : 'Use my location'}
            </button>
          </div>

          <label className="block">
            <span className="field-label">What happened?</span>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="field-control min-h-28"
              placeholder="Example: car is not starting, front left tire is flat, need towing from roadside"
            />
          </label>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Link
              to="/user/dashboard"
              className="btn-secondary"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-danger"
            >
              {isSubmitting ? 'Submitting...' : 'Find nearby help'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

export default RequestAssistance;
