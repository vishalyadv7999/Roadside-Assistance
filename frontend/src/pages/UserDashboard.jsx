import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteVehicle, getMyVehicles } from '../api/vehicleApi.js';
import VehicleList from '../components/VehicleList.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function UserDashboard() {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [loadingVehicles, setLoadingVehicles] = useState(true);
  const [vehicleError, setVehicleError] = useState('');
  const [deletingVehicleId, setDeletingVehicleId] = useState('');

  const loadVehicles = useCallback(async () => {
    try {
      setLoadingVehicles(true);
      setVehicleError('');
      const { data } = await getMyVehicles();
      setVehicles(data.vehicles);
    } catch (requestError) {
      setVehicleError(requestError.response?.data?.message || 'Could not load vehicles.');
    } finally {
      setLoadingVehicles(false);
    }
  }, []);

  useEffect(() => {
    loadVehicles();
  }, [loadVehicles]);

  const handleDeleteVehicle = async (vehicle) => {
    const confirmed = window.confirm(`Delete ${vehicle.brand} ${vehicle.model}?`);

    if (!confirmed) {
      return;
    }

    try {
      setDeletingVehicleId(vehicle._id);
      setVehicleError('');
      await deleteVehicle(vehicle._id);
      setVehicles((current) => current.filter((item) => item._id !== vehicle._id));
    } catch (requestError) {
      setVehicleError(requestError.response?.data?.message || 'Could not delete vehicle.');
    } finally {
      setDeletingVehicleId('');
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-lg bg-slate-950 p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-teal-200">Driver dashboard</p>
            <h1 className="mt-2 text-3xl font-black">
              Welcome back{user?.name ? `, ${user.name}` : ''}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              Keep vehicles ready, request roadside help, and track every service from booking to invoice.
            </p>
          </div>
          <Link
            to="/user/request-assistance"
            className="btn-danger"
          >
            Request roadside help
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="stat-card">
          <p className="text-sm font-semibold text-slate-600">Saved vehicles</p>
          <p className="mt-2 text-3xl font-bold text-slate-950">{vehicles.length}</p>
          <p className="mt-1 text-xs text-slate-500">Ready for faster booking</p>
        </div>
        <div className="stat-card">
          <p className="text-sm font-semibold text-slate-600">Active requests</p>
          <Link to="/user/requests" className="mt-2 inline-flex text-sm font-bold text-teal-700 hover:text-teal-800">
            Track requests
          </Link>
          <p className="mt-1 text-xs text-slate-500">Status, partner, price</p>
        </div>
        <div className="stat-card">
          <p className="text-sm font-semibold text-slate-600">Service history</p>
          <Link to="/user/history" className="mt-2 inline-flex text-sm font-bold text-teal-700 hover:text-teal-800">
            View completed services
          </Link>
          <p className="mt-1 text-xs text-slate-500">Invoices, reviews, complaints</p>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="section-title">My vehicles</h2>
            <p className="muted-copy mt-1">Add, edit, or remove vehicles linked to your account.</p>
          </div>
          <Link
            to="/user/vehicles/add"
            className="btn-primary"
          >
            Add Vehicle
          </Link>
        </div>
        <VehicleList
          deletingVehicleId={deletingVehicleId}
          error={vehicleError}
          loading={loadingVehicles}
          onDelete={handleDeleteVehicle}
          vehicles={vehicles}
        />
      </section>
    </div>
  );
}

export default UserDashboard;
