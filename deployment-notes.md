# Deployment Notes

## Backend: Render or Railway

Deploy the `backend` folder as a Node.js service.

Required environment variables:

```env
NODE_ENV=production
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=use_a_long_random_secret
CLIENT_URL=https://your-frontend-domain.com
CLIENT_URLS=https://your-frontend-domain.com,http://localhost:5173,http://127.0.0.1:5173
ADMIN_NAME=Roadside Admin
ADMIN_EMAIL=admin@roadsideaaa.com
ADMIN_PHONE=9999999999
ADMIN_PASSWORD=use_a_strong_admin_password
```

Build command:

```bash
npm install
```

Start command:

```bash
npm start
```

After the first deploy, run this from the backend service shell or locally with production env values:

```bash
npm run seed:admin
```

## Frontend: Vercel or Netlify

Deploy the `frontend` folder.

Required environment variable:

```env
VITE_API_URL=https://your-backend-domain.com/api
```

Build command:

```bash
npm run build
```

Publish directory:

```text
dist
```

The frontend includes Vercel rewrites and Netlify redirects so React Router routes work after refresh.

## MongoDB Atlas

- Use a MongoDB Atlas connection string in `MONGO_URI`.
- Add the backend host IP to Atlas Network Access.
- For Render/Railway dynamic egress IPs, use the platform's recommended static outbound IP option or temporarily allow access from `0.0.0.0/0` only if your database user has a strong password and least-privilege access.

## Security Checklist

- Never commit `.env`.
- Use a strong `JWT_SECRET`.
- Keep only production frontend domains in `CLIENT_URLS`.
- Keep admin credentials out of source control.
- Run `npm run seed:admin` after changing admin credentials.
- Confirm `/api/health` returns `{ "status": "ok" }` after deployment.
