const partnerServiceTypes = [
  { label: 'Breakdown repair', value: 'breakdown_repair' },
  { label: 'Towing', value: 'towing' },
  { label: 'Battery jump-start', value: 'battery_jump_start' },
  { label: 'Flat tire repair', value: 'flat_tire_repair' },
  { label: 'Fuel delivery', value: 'fuel_delivery' },
];

const verificationLabels = {
  pending: 'Pending',
  verified: 'Verified',
  rejected: 'Rejected',
};

const availabilityLabels = {
  available: 'Available',
  unavailable: 'Unavailable',
};

const getPartnerServiceTypeLabel = (value) =>
  partnerServiceTypes.find((serviceType) => serviceType.value === value)?.label || value;

const getVerificationLabel = (value) => verificationLabels[value] || value;

const getAvailabilityLabel = (value) => availabilityLabels[value] || value;

export {
  availabilityLabels,
  getAvailabilityLabel,
  getPartnerServiceTypeLabel,
  getVerificationLabel,
  partnerServiceTypes,
};
