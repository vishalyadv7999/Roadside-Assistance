import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getDashboardPath } from '../utils/auth.js';

const publicNavItems = [
  { label: 'Home', path: '/' },
  { label: 'Login', path: '/login' },
  { label: 'Register', path: '/register' },
];

function Navbar() {
  const { logout, user } = useAuth();
  const navItems = user
    ? {
        user: [
          { label: 'Home', path: '/' },
          { label: 'Dashboard', path: '/user/dashboard' },
          { label: 'Request Help', path: '/user/request-assistance' },
          { label: 'Requests', path: '/user/requests' },
          { label: 'History', path: '/user/history' },
        ],
        partner: [
          { label: 'Home', path: '/' },
          { label: 'Dashboard', path: '/partner/dashboard' },
        ],
        admin: [
          { label: 'Home', path: '/' },
          { label: 'Dashboard', path: '/admin/dashboard' },
        ],
      }[user.role] || [
        { label: 'Home', path: '/' },
        { label: 'Dashboard', path: getDashboardPath(user.role) },
      ]
    : publicNavItems;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <Link to="/" className="flex items-center gap-3 text-lg font-bold text-slate-950">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-teal-700 text-sm font-black text-white">
            RA
          </span>
          <span>
            Roadside Assistance
            <span className="block text-xs font-semibold text-slate-500">Verified roadside help</span>
          </span>
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-slate-950 text-white shadow-sm'
                    : item.label === 'Request Help'
                      ? 'bg-red-600 text-white shadow-sm hover:bg-red-700'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          {user && (
            <button
              type="button"
              onClick={logout}
              className="rounded-md border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-950"
            >
              Logout
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
