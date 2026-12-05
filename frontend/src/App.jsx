import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';

// Public Pages
import LandingPage from './pages/public/LandingPage';
import PublicEventsPage from './pages/public/PublicEventsPage';
import EventDetailsPage from './pages/public/EventDetailsPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import NotFoundPage from './pages/NotFoundPage';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import StudentEventsPage from './pages/student/StudentEventsPage';
import MyRegistrationsPage from './pages/student/MyRegistrationsPage';
import MyTeamsPage from './pages/student/MyTeamsPage';
import MatchSchedulesPage from './pages/student/MatchSchedulesPage';
import MatchResultsPage from './pages/student/MatchResultsPage';
import AnnouncementsPage from './pages/student/AnnouncementsPage';
import NotificationsPage from './pages/student/NotificationsPage';
import ProfilePage from './pages/student/ProfilePage';

// Coordinator & Admin Pages
import CoordinatorDashboard from './pages/coordinator/CoordinatorDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageEventsPage from './pages/admin/ManageEventsPage';
import ManageRegistrationsPage from './pages/admin/ManageRegistrationsPage';
import ManageTeamsPage from './pages/admin/ManageTeamsPage';
import ManageVenuesPage from './pages/admin/ManageVenuesPage';
import ManageMatchesPage from './pages/admin/ManageMatchesPage';
import ManageResultsPage from './pages/admin/ManageResultsPage';
import ManageStudentsPage from './pages/admin/ManageStudentsPage';
import ManageCategoriesPage from './pages/admin/ManageCategoriesPage';
import ManageAnnouncementsPage from './pages/admin/ManageAnnouncementsPage';
import ReportsAnalyticsPage from './pages/admin/ReportsAnalyticsPage';
import ActivityLogsPage from './pages/admin/ActivityLogsPage';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/events" element={<PublicEventsPage />} />
            <Route path="/events/:id" element={<EventDetailsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Student Routes */}
            <Route path="/student" element={<ProtectedRoute allowedRoles={['student']}><StudentDashboard /></ProtectedRoute>} />
            <Route path="/student/events" element={<ProtectedRoute allowedRoles={['student']}><StudentEventsPage /></ProtectedRoute>} />
            <Route path="/student/events/:id" element={<ProtectedRoute allowedRoles={['student']}><EventDetailsPage inDashboard /></ProtectedRoute>} />
            <Route path="/student/registrations" element={<ProtectedRoute allowedRoles={['student']}><MyRegistrationsPage /></ProtectedRoute>} />
            <Route path="/student/teams" element={<ProtectedRoute allowedRoles={['student']}><MyTeamsPage /></ProtectedRoute>} />
            <Route path="/student/matches" element={<ProtectedRoute allowedRoles={['student']}><MatchSchedulesPage /></ProtectedRoute>} />
            <Route path="/student/results" element={<ProtectedRoute allowedRoles={['student']}><MatchResultsPage /></ProtectedRoute>} />
            <Route path="/student/announcements" element={<ProtectedRoute allowedRoles={['student']}><AnnouncementsPage /></ProtectedRoute>} />
            <Route path="/student/notifications" element={<ProtectedRoute allowedRoles={['student']}><NotificationsPage /></ProtectedRoute>} />
            <Route path="/student/profile" element={<ProtectedRoute allowedRoles={['student']}><ProfilePage /></ProtectedRoute>} />

            {/* Event Coordinator Routes */}
            <Route path="/coordinator" element={<ProtectedRoute allowedRoles={['coordinator']}><CoordinatorDashboard /></ProtectedRoute>} />
            <Route path="/coordinator/events" element={<ProtectedRoute allowedRoles={['coordinator']}><ManageEventsPage /></ProtectedRoute>} />
            <Route path="/coordinator/registrations" element={<ProtectedRoute allowedRoles={['coordinator']}><ManageRegistrationsPage /></ProtectedRoute>} />
            <Route path="/coordinator/matches" element={<ProtectedRoute allowedRoles={['coordinator']}><ManageMatchesPage /></ProtectedRoute>} />
            <Route path="/coordinator/results" element={<ProtectedRoute allowedRoles={['coordinator']}><ManageResultsPage /></ProtectedRoute>} />

            {/* Administrator Routes */}
            <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/events" element={<ProtectedRoute allowedRoles={['admin']}><ManageEventsPage /></ProtectedRoute>} />
            <Route path="/admin/registrations" element={<ProtectedRoute allowedRoles={['admin']}><ManageRegistrationsPage /></ProtectedRoute>} />
            <Route path="/admin/teams" element={<ProtectedRoute allowedRoles={['admin']}><ManageTeamsPage /></ProtectedRoute>} />
            <Route path="/admin/venues" element={<ProtectedRoute allowedRoles={['admin']}><ManageVenuesPage /></ProtectedRoute>} />
            <Route path="/admin/matches" element={<ProtectedRoute allowedRoles={['admin']}><ManageMatchesPage /></ProtectedRoute>} />
            <Route path="/admin/results" element={<ProtectedRoute allowedRoles={['admin']}><ManageResultsPage /></ProtectedRoute>} />
            <Route path="/admin/students" element={<ProtectedRoute allowedRoles={['admin']}><ManageStudentsPage /></ProtectedRoute>} />
            <Route path="/admin/categories" element={<ProtectedRoute allowedRoles={['admin']}><ManageCategoriesPage /></ProtectedRoute>} />
            <Route path="/admin/announcements" element={<ProtectedRoute allowedRoles={['admin']}><ManageAnnouncementsPage /></ProtectedRoute>} />
            <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['admin']}><ReportsAnalyticsPage /></ProtectedRoute>} />
            <Route path="/admin/logs" element={<ProtectedRoute allowedRoles={['admin']}><ActivityLogsPage /></ProtectedRoute>} />

            {/* 404 */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
    </MotionConfig>
  );
}
