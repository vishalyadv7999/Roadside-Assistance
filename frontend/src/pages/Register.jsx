import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getDashboardPath } from '../utils/auth.js';

function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'user',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const user = await register(formData);
      navigate(getDashboardPath(user.role), { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mx-auto grid max-w-5xl overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm lg:grid-cols-[0.9fr_1.1fr]">
      <div className="bg-slate-950 p-6 text-white sm:p-8">
        <p className="text-sm font-bold uppercase tracking-wide text-teal-200">Create your account</p>
        <h1 className="mt-3 text-3xl font-black leading-tight">Get roadside help or join as a verified partner.</h1>
        <p className="mt-4 text-sm leading-6 text-slate-300">
          Drivers can request assistance, track service, and keep invoices. Partners can create profiles, set pricing,
          and receive jobs after admin verification.
        </p>
      </div>
      <div className="p-6 sm:p-8">
        <div>
          <p className="eyebrow">Roadside Assistance signup</p>
          <h2 className="page-title mt-2">Register</h2>
          <p className="muted-copy mt-2">Choose the account type that matches how you will use the platform.</p>
        </div>
        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        {error && (
          <div className="alert-error">
            {error}
          </div>
        )}
        <label className="block">
          <span className="field-label">Full name</span>
          <input
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            className="field-control"
            placeholder="Your name"
            required
          />
        </label>
        <label className="block">
          <span className="field-label">Email</span>
          <input
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            className="field-control"
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
        </label>
        <label className="block">
          <span className="field-label">Phone</span>
          <input
            name="phone"
            type="tel"
            value={formData.phone}
            onChange={handleChange}
            className="field-control"
            placeholder="Phone number"
            required
          />
        </label>
        <label className="block">
          <span className="field-label">Password</span>
          <input
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            className="field-control"
            placeholder="Create a password"
            minLength={8}
            autoComplete="new-password"
            required
          />
        </label>
        <label className="block">
          <span className="field-label">Account type</span>
          <select
            name="role"
            value={formData.role}
            onChange={handleChange}
            className="field-control"
          >
            <option value="user">Driver needing assistance</option>
            <option value="partner">Mechanic or towing partner</option>
          </select>
        </label>
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary w-full"
        >
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-600">
          Already registered?{' '}
          <Link to="/login" className="font-bold text-teal-700 hover:text-teal-800">
            Log in
          </Link>
        </p>
      </div>
    </section>
  );
}

export default Register;
