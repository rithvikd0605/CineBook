import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute'
import Navbar from './components/Navbar'

import Login         from './pages/Login'
import Register      from './pages/Register'
import Browse        from './pages/Browse'
import EventDetail   from './pages/EventDetail'
import SeatSelection from './pages/SeatSelection'
import PaymentPage   from './pages/PaymentPage'
import MyBookings    from './pages/MyBookings'
import AdminLayout   from './pages/admin/AdminLayout'
import Dashboard     from './pages/admin/Dashboard'
import AdminEvents   from './pages/admin/Events'
import AdminVenues   from './pages/admin/Venues'
import AdminShows    from './pages/admin/Shows'

export default function App() {
  return (
    <AuthProvider>
      <Navbar />
      <Routes>
        <Route path="/"               element={<Navigate to="/browse" replace />} />
        <Route path="/login"          element={<Login />} />
        <Route path="/register"       element={<Register />} />
        <Route path="/browse"         element={<Browse />} />
        <Route path="/events/:id"     element={<EventDetail />} />
        <Route path="/shows/:showId/seats" element={
          <ProtectedRoute><SeatSelection /></ProtectedRoute>
        } />
        <Route path="/payment/:id" element={
          <ProtectedRoute><PaymentPage /></ProtectedRoute>
        } />
        <Route path="/bookings" element={
          <ProtectedRoute><MyBookings /></ProtectedRoute>
        } />
        <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
          <Route index             element={<Dashboard />} />
          <Route path="events"     element={<AdminEvents />} />
          <Route path="venues"     element={<AdminVenues />} />
          <Route path="shows"      element={<AdminShows />} />
        </Route>
        <Route path="*" element={<Navigate to="/browse" replace />} />
      </Routes>
    </AuthProvider>
  )
}
