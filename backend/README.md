# Roadside AAA Backend

## First admin setup

Public registration only creates `user` and `partner` accounts. To create the first admin, set these values in `backend/.env`:

```env
ADMIN_NAME=Roadside Admin
ADMIN_EMAIL=admin@roadsideaaa.com
ADMIN_PHONE=9999999999
ADMIN_PASSWORD=replace_with_a_strong_admin_password
```

Then run:

```bash
npm run seed:admin
```

The seed script will skip creation if an admin already exists.
