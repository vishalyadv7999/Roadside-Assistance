import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getDashboardPath } from '../utils/auth.js';

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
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
      const user = await login(formData);
      const redirectTo = location.state?.from?.pathname || getDashboardPath(user.role);
      navigate(redirectTo, { replace: true });
    } catch (requestError) {
      if (requestError.response?.data?.message) {
        setError(requestError.response.data.message);
      } else if (requestError.request) {
        setError('Cannot reach the backend API. Please make sure the backend server is running on port 5000.');
      } else {
        setError('Login failed. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mx-auto grid max-w-5xl overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm lg:grid-cols-[0.9fr_1.1fr]">
      <div className="bg-slate-950 p-6 text-white sm:p-8">
        <p className="text-sm font-bold uppercase tracking-wide text-teal-200">Welcome back</p>
        <h1 className="mt-3 text-3xl font-black leading-tight">Sign in and continue where you left off.</h1>
        <p className="mt-4 text-sm leading-6 text-slate-300">
          Enter your email and password. We will verify your account and take you to the right dashboard for your role.
        </p>
        <div className="mt-8 grid gap-3">
          {[
            ['1', 'Enter your login details', 'Use the email and password you used during registration.'],
            ['2', 'We check your account type', 'Drivers, partners, and admins are sent to different dashboards.'],
            ['3', 'Continue your work safely', 'Track requests, manage jobs, or review platform activity.'],
          ].map(([step, title, copy]) => (
            <div key={title} className="flex gap-3 rounded-lg border border-white/10 bg-white/5 p-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-300 text-xs font-black text-slate-950">
                {step}
              </span>
              <div>
                <p className="text-sm font-bold text-white">{title}</p>
                <p className="mt-1 text-xs leading-5 text-slate-300">{copy}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="p-6 sm:p-8">
        <div>
          <p className="eyebrow">Roadside Assistance account</p>
          <h2 className="page-title mt-2">Log in</h2>
          <p className="muted-copy mt-2">Use the email and password you registered with.</p>
        </div>
        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        {error && (
          <div className="alert-error">
            {error}
          </div>
        )}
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
          <span className="field-label">Password</span>
          <input
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            className="field-control"
            placeholder="Password"
            autoComplete="current-password"
            required
          />
        </label>
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary w-full"
        >
          {isSubmitting ? 'Signing in...' : 'Continue to dashboard'}
        </button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-600">
          New to Roadside Assistance?{' '}
          <Link to="/register" className="font-bold text-teal-700 hover:text-teal-800">
            Create an account
          </Link>
        </p>
      </div>
    </section>
  );
}

export default Login;
