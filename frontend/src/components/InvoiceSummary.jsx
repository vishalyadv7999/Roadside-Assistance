import { getServiceTypeLabel, getStatusLabel } from '../utils/requests.js';

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const formatDate = (value) => (value ? new Date(value).toLocaleString() : 'Not available');

function InvoiceSummary({ invoice }) {
  if (!invoice) {
    return null;
  }

  const vehicle = invoice.vehicleDetails;

  return (
    <section className="panel panel-pad">
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="eyebrow">Invoice summary</p>
          <h1 className="page-title mt-2">{invoice.invoiceId}</h1>
          <p className="muted-copy mt-1">Completed service details and partner charges.</p>
        </div>
        <p className="text-3xl font-black text-slate-950">{currencyFormatter.format(invoice.price || 0)}</p>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div>
          <p className="text-sm font-medium text-slate-500">Customer</p>
          <p className="mt-1 font-semibold text-slate-950">{invoice.userName}</p>
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500">Partner</p>
          <p className="mt-1 font-semibold text-slate-950">
            {invoice.partnerDetails?.name || 'Not assigned'}
          </p>
          {invoice.partnerDetails?.phone && (
            <p className="mt-1 text-sm text-slate-600">{invoice.partnerDetails.phone}</p>
          )}
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500">Vehicle</p>
          <p className="mt-1 font-semibold text-slate-950">
            {vehicle
              ? `${vehicle.registrationNumber} - ${vehicle.brand} ${vehicle.model}`
              : 'Not available'}
          </p>
          {vehicle && (
            <p className="mt-1 text-sm text-slate-600">
              {vehicle.vehicleType} | {vehicle.fuelType} | {vehicle.year}
            </p>
          )}
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500">Service</p>
          <p className="mt-1 font-semibold text-slate-950">{getServiceTypeLabel(invoice.serviceType)}</p>
          <p className="mt-1 text-sm text-slate-600">{getStatusLabel(invoice.status)}</p>
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500">Location</p>
          <p className="mt-1 font-semibold text-slate-950">
            {invoice.location?.address}, {invoice.location?.city}
          </p>
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500">Date</p>
          <p className="mt-1 font-semibold text-slate-950">{formatDate(invoice.date)}</p>
        </div>
      </div>

      <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
        <p className="text-sm font-medium text-slate-500">Notes</p>
        <p className="mt-1 text-sm text-slate-700">{invoice.notes || 'No notes added.'}</p>
      </div>
    </section>
  );
}

export default InvoiceSummary;
