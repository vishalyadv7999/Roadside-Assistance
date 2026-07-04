import { Link } from 'react-router-dom';

function VehicleCard({ deleting, onDelete, vehicle }) {
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-200 hover:shadow-md">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-teal-700">
            {vehicle.registrationNumber}
          </p>
          <h3 className="mt-1 text-lg font-bold text-slate-950">
            {vehicle.brand} {vehicle.model}
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            {vehicle.vehicleType} - {vehicle.fuelType} - {vehicle.year}
          </p>
          {vehicle.notes && <p className="mt-3 text-sm text-slate-600">{vehicle.notes}</p>}
        </div>
        <div className="flex gap-2">
          <Link
            to={`/user/vehicles/${vehicle._id}/edit`}
            className="btn-secondary px-3 py-2"
          >
            Edit
          </Link>
          <button
            type="button"
            onClick={() => onDelete(vehicle)}
            disabled={deleting}
            className="rounded-md border border-red-200 px-3 py-2 text-sm font-bold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </article>
  );
}

export default VehicleCard;
