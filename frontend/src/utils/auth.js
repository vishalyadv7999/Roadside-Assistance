const dashboardPaths = {
  user: '/user/dashboard',
  partner: '/partner/dashboard',
  admin: '/admin/dashboard',
};

const getDashboardPath = (role) => dashboardPaths[role] || '/login';

export { getDashboardPath };
