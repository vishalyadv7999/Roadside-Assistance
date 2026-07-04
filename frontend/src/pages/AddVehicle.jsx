import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createVehicle } from '../api/vehicleApi.js';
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

function AddVehicle() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      await createVehicle(formData);
      navigate('/user/dashboard', { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not add vehicle. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="panel panel-pad">
      <div className="mb-6">
        <p className="eyebrow">Vehicle details</p>
        <h1 className="page-title mt-2">Add a vehicle</h1>
        <p className="muted-copy mt-2">Save vehicle details now so help can be dispatched faster later.</p>
      </div>
      <VehicleForm
        error={error}
        formData={formData}
        isSubmitting={isSubmitting}
        onCancel={() => navigate('/user/dashboard')}
        onChange={handleChange}
        onSubmit={handleSubmit}
        submitLabel="Add vehicle"
      />
    </section>
  );
}

export default AddVehicle;
