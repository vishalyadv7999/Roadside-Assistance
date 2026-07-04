import { useState } from 'react';

function ComplaintForm({ disabled = false, onSubmit }) {
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({ subject, description }, () => {
      setSubject('');
      setDescription('');
    });
  };

  return (
    <form className="space-y-3 rounded-lg border border-slate-200 bg-white p-4" onSubmit={handleSubmit}>
      <div>
        <h3 className="font-bold text-slate-950">Need to report a problem?</h3>
        <p className="mt-1 text-xs leading-5 text-slate-600">Share what happened so the admin team can review it.</p>
      </div>
      <label className="block">
        <span className="field-label">Subject</span>
        <input
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
          className="field-control"
          placeholder="Example: late arrival or unsafe behavior"
          disabled={disabled}
          required
        />
      </label>
      <label className="block">
        <span className="field-label">Description</span>
        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows="3"
          className="field-control"
          placeholder="Describe the issue clearly"
          disabled={disabled}
          required
        />
      </label>
      <button
        type="submit"
        disabled={disabled}
        className="rounded-md border border-red-200 bg-white px-4 py-2.5 text-sm font-bold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {disabled ? 'Submitting...' : 'Submit complaint'}
      </button>
    </form>
  );
}

export default ComplaintForm;
