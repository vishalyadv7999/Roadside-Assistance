import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getVehicle, updateVehicle } from '../api/vehicleApi.js';
import VehicleForm from '../components/VehicleForm.jsx';

const initialFormData = {
  vehicleType: '',
  brand: '',
  model: '',
  registrationNumber: '',
  fuelType: '',
  year: '',
  notes: '',
};

function EditVehicle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState(initialFormData);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadVehicle = async () => {
      try {
        setLoading(true);
        const { data } = await getVehicle(id);
        setFormData({
          vehicleType: data.vehicle.vehicleType || '',
          brand: data.vehicle.brand || '',
          model: data.vehicle.model || '',
          registrationNumber: data.vehicle.registrationNumber || '',
          fuelType: data.vehicle.fuelType || '',
          year: data.vehicle.year || '',
          notes: data.vehicle.notes || '',
        });
      } catch (requestError) {
        setError(requestError.response?.data?.message || 'Could not load vehicle.');
      } finally {
        setLoading(false);
      }
    };

    loadVehicle();
  }, [id]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      await updateVehicle(id, formData);
      navigate('/user/dashboard', { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not update vehicle. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <section className="panel panel-pad">
        <p className="text-sm text-slate-600">Loading vehicle...</p>
      </section>
    );
  }

  return (
    <section className="panel panel-pad">
      <div className="mb-6">
        <p className="eyebrow">Vehicle details</p>
        <h1 className="page-title mt-2">Edit vehicle</h1>
        <p className="muted-copy mt-2">Keep registration, fuel, and notes accurate for partners.</p>
      </div>
      <VehicleForm
        error={error}
        formData={formData}
        isSubmitting={isSubmitting}
        onCancel={() => navigate('/user/dashboard')}
        onChange={handleChange}
        onSubmit={handleSubmit}
        submitLabel="Save changes"
      />
    </section>
  );
}

export default EditVehicle;
