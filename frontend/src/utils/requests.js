const serviceTypes = [
  { label: 'Breakdown repair', value: 'breakdown_repair' },
  { label: 'Towing', value: 'towing' },
  { label: 'Battery jump-start', value: 'battery_jump_start' },
  { label: 'Flat tire repair', value: 'flat_tire_repair' },
  { label: 'Fuel delivery', value: 'fuel_delivery' },
];

const statusLabels = {
  pending: 'Pending',
  assigned: 'Assigned',
  accepted: 'Accepted',
  rejected: 'Rejected',
  on_the_way: 'On the way',
  in_progress: 'In progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const getServiceTypeLabel = (value) =>
  serviceTypes.find((serviceType) => serviceType.value === value)?.label || value;

const getStatusLabel = (value) => statusLabels[value] || value;

export { getServiceTypeLabel, getStatusLabel, serviceTypes };
