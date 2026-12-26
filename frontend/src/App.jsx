import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import LiveOrders from './pages/LiveOrders';
import Login from './pages/Login';
import Register from './pages/Register';
import Menu from './pages/Menu';
import ProtectedRoute from './components/ProtectedRoute';
import CustomerOrder from './pages/CustomerOrder';
import TrackOrder from './pages/TrackOrder';
import AdminDashboard from './pages/AdminDashboard';
import StaffManagement from './pages/stuffManagement';
import ModeratorDashboard from './pages/ModeratorDashboard';
import RestaurantQRPage from './pages/RestaurantQRPage';
import HomePage from './pages/HomePage';
import Plans from './pages/Plans';
import RestaurantProfile from './pages/RestaurantProfile';
import RestaurantProfileSettings from './pages/RestaurantProfileSettings';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* --- 1. PUBLIC ROUTES (Anyone can access these) --- */}
        <Route path="/" element={<HomePage />} />
        <Route path="/plans" element={<Plans />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/track/:id" element={<TrackOrder />} />
        <Route path="/order/:restaurantId" element={<CustomerOrder />} />
        <Route path="/restaurants/:restaurantId" element={<RestaurantProfile />} />

        <Route element={<ProtectedRoute allowedRoles={['moderator']} />}>
          <Route path="moderator" element={<ModeratorDashboard />} />
        </Route>


        {/* --- 2. STAFF LAYOUT (The shared sidebar/header) --- */}
        <Route element={<Layout />}>

          {/* KITCHEN STAFF & ADMIN: Both can see the Kanban Board */}
          <Route element={<ProtectedRoute allowedRoles={['admin', 'staff']} />}>
            <Route path="kitchen" element={<LiveOrders />} />
          </Route>

          {/* ADMIN ONLY: Only the owner can see the Dashboard and Edit the Menu */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="menu" element={<Menu />} />
            <Route path="AdminDashboard" element={<AdminDashboard />} />
            <Route path="restaurant-profile" element={<RestaurantProfileSettings />} />
            <Route path="staff" element={<StaffManagement />} />
            <Route path="restaurant-qr" element={<RestaurantQRPage />} />
          </Route>

        </Route>

        <Route
          path="*"
          element={
            <main className="p-8 text-center">
              <h1 className="font-heading text-2xl font-bold">Page not found</h1>
              <p>Please check the link or scan the restaurant’s QR code.</p>
            </main>
          }
        />

      </Routes>
    </BrowserRouter>
  );
}
