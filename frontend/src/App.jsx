import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PublicProfilePage from './pages/PublicProfilePage';
import LeaderboardsPage from './pages/LeaderboardsPage';
import StudentDashboardPage from './pages/StudentDashboardPage';
import EditProfilePage from './pages/EditProfilePage';
import PlatformLinkingPage from './pages/PlatformLinkingPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminStudentListPage from './pages/AdminStudentListPage';
import AdminStudentDetailPage from './pages/AdminStudentDetailPage';
import AdminLeaderboardsPage from './pages/AdminLeaderboardsPage';
import AdminAnalyticsPage from './pages/AdminAnalyticsPage';
import { AuthProvider } from './auth/AuthContext';
import ProtectedRoute from './auth/ProtectedRoute';
import AdminRoute from './auth/AdminRoute';

function App() {
  return (
    <AuthProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth/login" element={<LoginPage />} />
          <Route path="/auth/register" element={<RegisterPage />} />
          <Route path="/u/:username" element={<PublicProfilePage />} />
          <Route path="/leaderboards" element={<LeaderboardsPage />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <StudentDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/profile"
            element={
              <ProtectedRoute>
                <EditProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/platforms"
            element={
              <ProtectedRoute>
                <PlatformLinkingPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboardPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/students"
            element={
              <AdminRoute>
                <AdminStudentListPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/students/:id"
            element={
              <AdminRoute>
                <AdminStudentDetailPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/leaderboards"
            element={
              <AdminRoute>
                <AdminLeaderboardsPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/analytics"
            element={
              <AdminRoute>
                <AdminAnalyticsPage />
              </AdminRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </AuthProvider>
  );
}

export default App;

