import { partnerServiceTypes } from '../utils/partners.js';

function PartnerProfileForm({
  error,
  formData,
  isSubmitting,
  mode,
  onChange,
  onDocumentsChange,
  onServiceTypeChange,
  onSubmit,
}) {
  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="field-label">Business name</span>
          <input
            name="businessName"
            type="text"
            value={formData.businessName}
            onChange={onChange}
            className="field-control"
            placeholder="Fast Fix Garage"
            required
          />
        </label>
        <label className="block">
          <span className="field-label">Owner name</span>
          <input
            name="ownerName"
            type="text"
            value={formData.ownerName}
            onChange={onChange}
            className="field-control"
            placeholder="Owner full name"
            required
          />
        </label>
        <label className="block">
          <span className="field-label">Phone</span>
          <input
            name="phone"
            type="tel"
            value={formData.phone}
            onChange={onChange}
            className="field-control"
            placeholder="Phone number"
            required
          />
        </label>
        <label className="block">
          <span className="field-label">City</span>
          <input
            name="city"
            type="text"
            value={formData.city}
            onChange={onChange}
            className="field-control"
            placeholder="Ghaziabad"
            required
          />
        </label>
        <label className="block">
          <span className="field-label">Service radius (km)</span>
          <input
            name="serviceRadius"
            type="number"
            min="1"
            value={formData.serviceRadius}
            onChange={onChange}
            className="field-control"
            placeholder="15"
            required
          />
        </label>
        <label className="block">
          <span className="field-label">Experience (years)</span>
          <input
            name="experience"
            type="number"
            min="0"
            value={formData.experience}
            onChange={onChange}
            className="field-control"
            placeholder="5"
            required
          />
        </label>
      </div>

      <fieldset className="rounded-lg border border-slate-200 p-4">
        <legend className="px-1 text-sm font-bold text-slate-800">Service offerings</legend>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {partnerServiceTypes.map((serviceType) => (
            <label key={serviceType.value} className="flex items-center gap-3 rounded-md border border-slate-200 bg-white p-3">
              <input
                type="checkbox"
                checked={formData.serviceTypes.includes(serviceType.value)}
                onChange={() => onServiceTypeChange(serviceType.value)}
                className="h-4 w-4"
              />
              <span className="text-sm font-medium text-slate-700">{serviceType.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="rounded-lg border border-slate-200 p-4">
        <legend className="px-1 text-sm font-bold text-slate-800">Pricing</legend>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          {partnerServiceTypes.map((serviceType) => (
            <label key={serviceType.value} className="block">
              <span className="field-label">{serviceType.label}</span>
              <input
                name={`pricing.${serviceType.value}`}
                type="number"
                min="0"
                value={formData.pricing[serviceType.value]}
                onChange={onChange}
                className="field-control"
                placeholder="0"
              />
            </label>
          ))}
        </div>
      </fieldset>

      <label className="block">
        <span className="field-label">Documents</span>
        <textarea
          name="documents"
          value={formData.documentsText}
          onChange={onDocumentsChange}
          className="field-control min-h-24"
          placeholder="Add document names or URLs, one per line"
        />
      </label>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary"
        >
          {isSubmitting ? 'Saving...' : mode === 'create' ? 'Create Profile' : 'Save Profile'}
        </button>
      </div>
    </form>
  );
}

export default PartnerProfileForm;
