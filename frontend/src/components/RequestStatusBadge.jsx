import { getStatusLabel } from '../utils/requests.js';

const statusStyles = {
  pending: 'bg-amber-50 text-amber-700 ring-amber-200',
  assigned: 'bg-teal-50 text-teal-700 ring-teal-200',
  accepted: 'bg-cyan-50 text-cyan-700 ring-cyan-200',
  rejected: 'bg-red-50 text-red-700 ring-red-200',
  on_the_way: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  in_progress: 'bg-violet-50 text-violet-700 ring-violet-200',
  completed: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  cancelled: 'bg-slate-100 text-slate-700 ring-slate-200',
};

function RequestStatusBadge({ status }) {
  return (
    <span
      className={`inline-flex w-fit rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${
        statusStyles[status] || 'bg-slate-100 text-slate-700 ring-slate-200'
      }`}
    >
      {getStatusLabel(status)}
    </span>
  );
}

export default RequestStatusBadge;
