import api from './axios.js';

const createVehicle = (vehicleData) => api.post('/vehicles', vehicleData);
const getMyVehicles = () => api.get('/vehicles/my');
const getVehicle = (vehicleId) => api.get(`/vehicles/${vehicleId}`);
const updateVehicle = (vehicleId, vehicleData) => api.put(`/vehicles/${vehicleId}`, vehicleData);
const deleteVehicle = (vehicleId) => api.delete(`/vehicles/${vehicleId}`);

export { createVehicle, deleteVehicle, getMyVehicles, getVehicle, updateVehicle };
