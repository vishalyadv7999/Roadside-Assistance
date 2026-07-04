import VehicleCard from './VehicleCard.jsx';

function VehicleList({ deletingVehicleId, error, loading, onDelete, vehicles }) {
  if (loading) {
    return (
      <div className="panel panel-pad text-sm text-slate-600">
        Loading your saved vehicles...
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert-error">
        {error}
      </div>
    );
  }

  if (vehicles.length === 0) {
    return (
      <div className="empty-state">
        <h3 className="text-lg font-bold text-slate-950">Add a vehicle before an emergency</h3>
        <p className="muted-copy mx-auto mt-2 max-w-md">
          Saved vehicle details help partners identify your car or bike faster when you request assistance.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {vehicles.map((vehicle) => (
        <VehicleCard
          key={vehicle._id}
          deleting={deletingVehicleId === vehicle._id}
          onDelete={onDelete}
          vehicle={vehicle}
        />
      ))}
    </div>
  );
}

export default VehicleList;
