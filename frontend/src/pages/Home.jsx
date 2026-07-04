import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function Home() {
  const { user } = useAuth();

  return (
    <div className="space-y-12">
      <section className="grid gap-8 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm lg:grid-cols-[1.06fr_0.94fr]">
        <div className="flex flex-col justify-center gap-6 p-6 sm:p-8 lg:p-10">
          <p className="eyebrow">Roadside assistance, without the guesswork</p>
          <div className="space-y-4">
            <h1 className="max-w-3xl text-4xl font-black leading-tight text-slate-950 sm:text-5xl">
              Stuck on the road? Get verified help nearby.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              Choose the issue, share your location, and track your mechanic until help arrives. Clear pricing,
              verified partners, and real updates when the situation is stressful.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            {user?.role === 'user' ? (
              <>
                <Link to="/user/request-assistance" className="btn-danger px-5 py-3">
                  Request roadside help
                </Link>
                <Link to="/user/requests" className="btn-secondary px-5 py-3">
                  Track my request
                </Link>
              </>
            ) : (
              <>
                <Link to="/register" className="btn-danger px-5 py-3">
                  Get help now
                </Link>
                <Link to="/register" className="btn-secondary px-5 py-3">
                  Join as partner
                </Link>
              </>
            )}
          </div>
          <div className="grid gap-3 pt-2 sm:grid-cols-3">
            {[
              ['Verified partners', 'Admin-reviewed profiles'],
              ['Fast response', 'Nearby matching by city'],
              ['Transparent pricing', 'See partner rates first'],
            ].map(([title, copy]) => (
              <div key={title} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-sm font-bold text-slate-950">{title}</p>
                <p className="mt-1 text-xs leading-5 text-slate-600">{copy}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-950 p-5 text-white sm:p-8 lg:p-10">
          <div className="rounded-lg border border-white/10 bg-white/5 p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-teal-200">Live request</p>
                <h2 className="mt-2 text-2xl font-black">Towing needed</h2>
                <p className="mt-2 text-sm leading-6 text-slate-300">NH 9, Ghaziabad</p>
              </div>
              <span className="rounded-full bg-amber-300 px-3 py-1 text-xs font-black text-amber-950">
                Assigned
              </span>
            </div>
            <div className="mt-6 space-y-4">
              {[
                ['Request created', 'Vehicle and issue shared'],
                ['Partner assigned', 'Verified garage accepted'],
                ['On the way', 'Live location updates enabled'],
              ].map(([title, copy], index) => (
                <div key={title} className="flex gap-3">
                  <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-400 text-xs font-black text-slate-950">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-bold">{title}</p>
                    <p className="text-sm text-slate-300">{copy}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 rounded-lg bg-white p-4 text-slate-950">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold">Rescue Garage</p>
                  <p className="text-xs text-slate-600">4.8 rating | 25-35 mins</p>
                </div>
                <p className="text-lg font-black">INR 1,500</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          ['1. Tell us what happened', 'Pick towing, battery jump-start, flat tire repair, fuel delivery, or breakdown repair.'],
          ['2. Choose verified help', 'Review nearby partners, prices, ratings, and availability before booking.'],
          ['3. Track until complete', 'Watch status changes from accepted to completed and keep invoice history.'],
        ].map(([title, copy]) => (
          <div key={title} className="panel panel-pad">
            <h2 className="section-title">{title}</h2>
            <p className="muted-copy mt-2">{copy}</p>
          </div>
        ))}
      </section>

      <section className="panel panel-pad">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Services</p>
            <h2 className="page-title mt-2">Help for the moments that stop your trip</h2>
          </div>
          <p className="muted-copy max-w-xl">
            Built for practical roadside workflows: request, assign, accept, track, close, invoice, and review.
          </p>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {['Breakdown repair', 'Towing', 'Battery jump-start', 'Flat tire repair', 'Fuel delivery'].map((service) => (
            <div key={service} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="font-bold text-slate-950">{service}</p>
              <p className="mt-2 text-xs leading-5 text-slate-600">Book with verified local partners.</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="panel panel-pad">
          <p className="eyebrow">Trust and safety</p>
          <h2 className="page-title mt-2">Designed for stressful roadside moments</h2>
          <p className="muted-copy mt-3">
            Drivers see status badges, assigned partner details, pricing, invoice summaries, and service history
            without digging through menus.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            ['Verified mechanics', 'Admins approve partner profiles before jobs.'],
            ['Live tracking', 'Partners can share GPS updates from their device.'],
            ['Clear service record', 'Completed requests create invoices and history.'],
            ['Account roles', 'Users, partners, and admins stay in their own workflows.'],
          ].map(([title, copy]) => (
            <div key={title} className="panel p-4">
              <p className="font-bold text-slate-950">{title}</p>
              <p className="muted-copy mt-1">{copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-lg bg-slate-950 p-6 text-white sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-teal-200">For garages and towing teams</p>
            <h2 className="mt-2 text-2xl font-black">Join the verified partner network.</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              Create a profile, set your service area and pricing, then wait for admin verification before receiving jobs.
            </p>
          </div>
          <Link to="/register" className="btn-primary bg-white text-slate-950 hover:bg-slate-100">
            Register as partner
          </Link>
        </div>
      </section>

      <footer className="border-t border-slate-200 py-6 text-sm text-slate-500">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p>Roadside Assistance | Roadside assistance, mechanic booking, and service tracking.</p>
          <p>Clear pricing. Verified partners. Real-time updates.</p>
        </div>
      </footer>
    </div>
  );
}

export default Home;
