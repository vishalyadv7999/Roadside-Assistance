# Roadside Assistance

Roadside Assistance is a Roadside Vehicle Assistance and Mechanic Booking Platform built with React, Vite, Tailwind CSS, Express, MongoDB, JWT authentication, and Socket.io-ready request tracking.

## Project Structure

```text
roadside-aaa/
  backend/
  frontend/
```

## Features Covered

- User registration, login, JWT auth, and role-based dashboards
- Vehicle add, edit, delete, and ownership protection
- Roadside assistance request creation and cancellation
- Nearby verified mechanic discovery
- Mechanic booking with partner accept/reject flow
- Live status tracking and mechanic location placeholder
- Partner profile, service pricing, availability, verification status, jobs, and ratings
- Admin users, partners, verification, requests, live requests, reports, and complaints
- Service history, invoice summary, reviews, and complaints

## Local Setup

### Backend

```bash
cd backend
npm install
copy .env.example .env
npm run seed:admin
npm run dev
```

Set `MONGO_URI`, `JWT_SECRET`, and admin values in `backend/.env` before seeding the admin.

### Frontend

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

For local development, keep `VITE_API_URL=http://localhost:5000/api`.

## Scripts

Backend:

- `npm run dev` starts Express with nodemon.
- `npm start` starts Express for production.
- `npm run seed:admin` creates or syncs the admin from `.env`.

Frontend:

- `npm run dev` starts Vite.
- `npm run build` creates the production build.
- `npm run preview` previews the production build locally.

## Admin Setup

Public registration supports only `user` and `partner`. Admin login is enabled by seeding from `backend/.env`:

```bash
cd backend
npm run seed:admin
```

The seed script also updates the admin password, role, and active status if the admin email already exists.
