import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute.jsx';
import RoleProtectedRoute from '../components/RoleProtectedRoute.jsx';
import MainLayout from '../layouts/MainLayout.jsx';
import AddVehicle from '../pages/AddVehicle.jsx';
import AdminDashboard from '../pages/AdminDashboard.jsx';
import EditVehicle from '../pages/EditVehicle.jsx';
import Home from '../pages/Home.jsx';
import Invoice from '../pages/Invoice.jsx';
import LiveTracking from '../pages/LiveTracking.jsx';
import Login from '../pages/Login.jsx';
import MyRequests from '../pages/MyRequests.jsx';
import NearbyMechanics from '../pages/NearbyMechanics.jsx';
import PartnerDashboard from '../pages/PartnerDashboard.jsx';
import Register from '../pages/Register.jsx';
import RequestAssistance from '../pages/RequestAssistance.jsx';
import RequestConfirmation from '../pages/RequestConfirmation.jsx';
import ServiceHistory from '../pages/ServiceHistory.jsx';
import UserDashboard from '../pages/UserDashboard.jsx';

function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<RoleProtectedRoute roles={['user']} />}>
            <Route path="user/dashboard" element={<UserDashboard />} />
            <Route path="user/vehicles/add" element={<AddVehicle />} />
            <Route path="user/vehicles/:id/edit" element={<EditVehicle />} />
            <Route path="user/request-assistance" element={<RequestAssistance />} />
            <Route path="user/requests" element={<MyRequests />} />
            <Route path="user/history" element={<ServiceHistory />} />
            <Route path="user/invoices/:requestId" element={<Invoice />} />
            <Route path="user/requests/:id/confirmation" element={<RequestConfirmation />} />
            <Route path="user/requests/:id/tracking" element={<LiveTracking />} />
            <Route path="user/requests/:id/nearby" element={<NearbyMechanics />} />
          </Route>
          <Route element={<RoleProtectedRoute roles={['partner']} />}>
            <Route path="partner/dashboard" element={<PartnerDashboard />} />
          </Route>
          <Route element={<RoleProtectedRoute roles={['admin']} />}>
            <Route path="admin/dashboard" element={<AdminDashboard />} />
          </Route>
        </Route>
        <Route path="dashboard/user" element={<Navigate to="/user/dashboard" replace />} />
        <Route path="dashboard/partner" element={<Navigate to="/partner/dashboard" replace />} />
        <Route path="dashboard/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;
