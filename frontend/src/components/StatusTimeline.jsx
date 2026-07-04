import { getStatusLabel } from '../utils/requests.js';

const trackingStatuses = ['accepted', 'on_the_way', 'in_progress', 'completed'];

function StatusTimeline({ status }) {
  const currentIndex = trackingStatuses.indexOf(status);

  return (
    <div className="grid gap-3 sm:grid-cols-4">
      {trackingStatuses.map((item, index) => {
        const isComplete = currentIndex >= index;
        const isCurrent = currentIndex === index;

        return (
          <div
            key={item}
            className={`rounded-lg border p-4 ${
              isComplete ? 'border-teal-200 bg-teal-50' : 'border-slate-200 bg-white'
            }`}
          >
            <div
              className={`mb-3 flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                isComplete ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-500'
              }`}
            >
              {index + 1}
            </div>
            <p className="text-sm font-semibold text-slate-950">{getStatusLabel(item)}</p>
            <p className="mt-1 text-xs text-slate-600">
              {isCurrent ? 'Current status' : isComplete ? 'Completed step' : 'Waiting'}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export default StatusTimeline;
