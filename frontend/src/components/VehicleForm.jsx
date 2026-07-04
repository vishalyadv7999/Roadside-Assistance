const currentYear = new Date().getFullYear();
const fuelTypes = [
  { label: 'Petrol', value: 'petrol' },
  { label: 'Diesel', value: 'diesel' },
  { label: 'Electric', value: 'electric' },
  { label: 'Hybrid', value: 'hybrid' },
  { label: 'CNG', value: 'cng' },
  { label: 'Other', value: 'other' },
];

function VehicleForm({ error, formData, isSubmitting, onCancel, onChange, onSubmit, submitLabel }) {
  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      {error && (
        <div className="alert-error">
          {error}
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="field-label">Vehicle type</span>
          <input
            name="vehicleType"
            type="text"
            value={formData.vehicleType}
            onChange={onChange}
            className="field-control"
            placeholder="Car, bike, truck"
            required
          />
        </label>
        <label className="block">
          <span className="field-label">Brand</span>
          <input
            name="brand"
            type="text"
            value={formData.brand}
            onChange={onChange}
            className="field-control"
            placeholder="Honda"
            required
          />
        </label>
        <label className="block">
          <span className="field-label">Model</span>
          <input
            name="model"
            type="text"
            value={formData.model}
            onChange={onChange}
            className="field-control"
            placeholder="City"
            required
          />
        </label>
        <label className="block">
          <span className="field-label">Registration number</span>
          <input
            name="registrationNumber"
            type="text"
            value={formData.registrationNumber}
            onChange={onChange}
            className="field-control uppercase"
            placeholder="MH12AB1234"
            required
          />
        </label>
        <label className="block">
          <span className="field-label">Fuel type</span>
          <select
            name="fuelType"
            value={formData.fuelType}
            onChange={onChange}
            className="field-control"
            required
          >
            <option value="">Select fuel type</option>
            {fuelTypes.map((fuelType) => (
              <option key={fuelType.value} value={fuelType.value}>
                {fuelType.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="field-label">Year</span>
          <input
            name="year"
            type="number"
            min="1900"
            max={currentYear + 1}
            value={formData.year}
            onChange={onChange}
            className="field-control"
            placeholder={String(currentYear)}
            required
          />
        </label>
      </div>
      <label className="block">
        <span className="field-label">Notes</span>
        <textarea
          name="notes"
          value={formData.notes}
          onChange={onChange}
          className="field-control min-h-24"
          placeholder="Optional details partners should know"
        />
      </label>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="btn-secondary"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary"
        >
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}

export default VehicleForm;
