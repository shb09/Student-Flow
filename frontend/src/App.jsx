import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { OverlayProvider } from './context/OverlayContext';
import { YoutubePlayerProvider } from './context/YoutubePlayerContext';

import ProtectedRoute from './components/common/ProtectedRoute';
import AdminRoute from './components/common/AdminRoute';
import AppLayout from './components/layout/AppLayout';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import VerifyEmail from './pages/auth/VerifyEmail';
import Onboarding from './pages/auth/Onboarding';
import Dashboard from './pages/dashboard/Dashboard';
import FocusPage from './pages/focus/FocusPage';
import AcademicsPage from './pages/academics/AcademicsPage';
import AccountPage from './pages/account/AccountPage';
import TasksPage from './pages/tasks/TasksPage';
import TaskForm from './pages/tasks/TaskForm';
import TaskDetail from './pages/tasks/TaskDetail';
import ErrorBoundary from './components/common/ErrorBoundary';
import SettingsPage from './pages/settings/SettingsPage';
import AdminPanel from './pages/admin/AdminPanel';
import TimetableBuilder from './pages/timetable/TimetableBuilder';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <OverlayProvider>
          <YoutubePlayerProvider>
          <Toaster position="top-right" toastOptions={{ duration: 3000, className: 'toast-custom' }} />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/verify-email/:token" element={<VerifyEmail />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/focus" element={<ErrorBoundary><FocusPage /></ErrorBoundary>} />
              <Route path="/academics" element={<ErrorBoundary><AcademicsPage /></ErrorBoundary>} />
              <Route path="/account" element={<ErrorBoundary><AccountPage /></ErrorBoundary>} />
              <Route path="/tasks" element={<ErrorBoundary><TasksPage /></ErrorBoundary>} />
              <Route path="/tasks/new" element={<TaskForm />} />
              <Route path="/tasks/edit/:id" element={<TaskForm />} />
              <Route path="/tasks/:id" element={<TaskDetail />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminPanel />
                  </AdminRoute>
                }
              />
              <Route
                path="/timetable"
                element={
                  <AdminRoute>
                    <TimetableBuilder />
                  </AdminRoute>
                }
              />

              {/* Legacy redirects */}
              <Route path="/productivity" element={<Navigate to="/focus" replace />} />
              <Route path="/pomodoro" element={<Navigate to="/focus" replace />} />
              <Route path="/music" element={<Navigate to="/focus" replace />} />
              <Route path="/kanban" element={<Navigate to="/tasks" replace />} />
              <Route path="/feedback" element={<Navigate to="/account" replace />} />
              <Route path="/attendance" element={<Navigate to="/academics" replace />} />
              <Route path="/my-timetable" element={<Navigate to="/academics" replace />} />
              <Route path="/profile" element={<Navigate to="/account" replace />} />
            </Route>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </YoutubePlayerProvider>
        </OverlayProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
