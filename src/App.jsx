import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, getHomeRouteForRole, useAuth } from './auth/AuthContext';
import ProtectedRoute from './auth/ProtectedRoute';
import RoleBasedRoute from './auth/RoleBasedRoute';
import { ToastProvider } from './components/common/ToastContext';
import AppShell from './components/layout/AppShell';
import LoginPage from './pages/auth/LoginPage';
import NotFoundPage from './pages/auth/NotFoundPage';
import RegisterPage from './pages/auth/RegisterPage';
import AuthorContentDetailPage from './pages/author/AuthorContentDetailPage';
import AuthorContentsPage from './pages/author/AuthorContentsPage';
import AuthorDashboardPage from './pages/author/AuthorDashboardPage';
import ContentCreatePage from './pages/author/ContentCreatePage';
import ContentEditPage from './pages/author/ContentEditPage';
import EditorDashboardPage from './pages/editor/EditorDashboardPage';
import EditorReviewDetailPage from './pages/editor/EditorReviewDetailPage';
import EditorSubmissionsPage from './pages/editor/EditorSubmissionsPage';
import { ROLES } from './utils/constants';

function RootRedirect() {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated || !user?.role) {
    return <Navigate to="/login" replace />;
  }
  return <Navigate to={getHomeRouteForRole(user.role)} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<RootRedirect />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route element={<ProtectedRoute />}>
              {/* AUTHOR Routes */}
              <Route element={<RoleBasedRoute allowedRoles={[ROLES.AUTHOR]} />}>
                <Route element={<AppShell />}>
                  <Route path="/author" element={<AuthorDashboardPage />} />
                  <Route path="/author/contents" element={<AuthorContentsPage />} />
                  <Route path="/author/contents/new" element={<ContentCreatePage />} />
                  <Route path="/author/contents/:id" element={<AuthorContentDetailPage />} />
                  <Route path="/author/contents/:id/edit" element={<ContentEditPage />} />
                </Route>
              </Route>

              {/* EDITOR Routes */}
              <Route element={<RoleBasedRoute allowedRoles={[ROLES.EDITOR]} />}>
                <Route element={<AppShell />}>
                  <Route path="/editor" element={<EditorDashboardPage />} />
                  <Route path="/editor/submissions" element={<EditorSubmissionsPage />} />
                  <Route path="/editor/review/:id" element={<EditorReviewDetailPage />} />
                </Route>
              </Route>
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
