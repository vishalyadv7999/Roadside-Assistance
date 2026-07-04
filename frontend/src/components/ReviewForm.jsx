import { useState } from 'react';

function ReviewForm({ disabled = false, onSubmit, existingReview }) {
  const [rating, setRating] = useState(existingReview?.rating || 5);
  const [comment, setComment] = useState(existingReview?.comment || '');

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({ rating, comment });
  };

  if (existingReview) {
    return (
      <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
        <p className="text-sm font-bold text-emerald-800">Review submitted</p>
        <p className="mt-1 text-sm text-emerald-700">
          Rating: {existingReview.rating}/5 {existingReview.comment ? `- ${existingReview.comment}` : ''}
        </p>
      </div>
    );
  }

  return (
    <form className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4" onSubmit={handleSubmit}>
      <h3 className="font-bold text-slate-950">Rate this service</h3>
      <label className="block">
        <span className="field-label">Rating</span>
        <select
          value={rating}
          onChange={(event) => setRating(Number(event.target.value))}
          className="field-control"
          disabled={disabled}
        >
          {[5, 4, 3, 2, 1].map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="field-label">Comment</span>
        <textarea
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          rows="3"
          className="field-control"
          placeholder="What went well? Anything the partner should improve?"
          disabled={disabled}
        />
      </label>
      <button
        type="submit"
        disabled={disabled}
        className="btn-primary"
      >
        {disabled ? 'Submitting...' : 'Submit review'}
      </button>
    </form>
  );
}

export default ReviewForm;
