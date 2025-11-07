import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import React, { Suspense } from 'react';

// Lazy load pages for code splitting
const Login = React.lazy(() => import('@/pages/auth/login'));
const Register = React.lazy(() => import('@/pages/auth/register'));
const Dashboard = React.lazy(() => import('@/pages/dashboard'));
const Projects = React.lazy(() => import('@/pages/project/dashboard'));
const ProjectData = React.lazy(() => import('@/pages/project/projectData'));
const Tasks = React.lazy(() => import('@/pages/tasks/enhanced-dashboard'));
const CRM = React.lazy(() => import('@/pages/crm/dashboard'));
const Email = React.lazy(() => import('@/pages/email/index'));
const DesignStudio = React.lazy(() => import('@/pages/design-studio/DesignStudio'));
const DesignStudioProjects = React.lazy(() => import('@/pages/design-studio/project'));
const Users = React.lazy(() => import('@/pages/users/dashboard'));
const Admin = React.lazy(() => import('@/pages/admin/dashboard'));
const Integrations = React.lazy(() => import('@/pages/integrations/dashboard'));

/**
 * Loading Component
 */
const LoadingFallback = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
      <p className="mt-4 text-gray-600">Loading...</p>
    </div>
  </div>
);

/**
 * Protected Route Component
 * Requires authentication to access
 */
interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingFallback />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

/**
 * Public Route Component
 * Redirects to dashboard if already authenticated
 */
interface PublicRouteProps {
  children: React.ReactNode;
}

const PublicRoute: React.FC<PublicRouteProps> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingFallback />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

/**
 * App Routes Component
 */
export const AppRoutes: React.FC = () => {
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          {/* Public Routes - Authentication */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            }
          />

          {/* Protected Routes - Main Application */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* Project Routes */}
          <Route
            path="/projects"
            element={
              <ProtectedRoute>
                <Projects />
              </ProtectedRoute>
            }
          />
          <Route
            path="/projects/:id"
            element={
              <ProtectedRoute>
                <ProjectData />
              </ProtectedRoute>
            }
          />
          <Route
            path="/project"
            element={
              <ProtectedRoute>
                <Projects />
              </ProtectedRoute>
            }
          />
          <Route
            path="/projectdata"
            element={
              <ProtectedRoute>
                <ProjectData />
              </ProtectedRoute>
            }
          />
          <Route
            path="/projectdata/:id"
            element={
              <ProtectedRoute>
                <ProjectData />
              </ProtectedRoute>
            }
          />

          {/* Task Routes */}
          <Route
            path="/tasks"
            element={
              <ProtectedRoute>
                <Tasks />
              </ProtectedRoute>
            }
          />

          {/* CRM Routes */}
          <Route
            path="/crm"
            element={
              <ProtectedRoute>
                <CRM />
              </ProtectedRoute>
            }
          />

          {/* Email Routes */}
          <Route
            path="/email"
            element={
              <ProtectedRoute>
                <Email />
              </ProtectedRoute>
            }
          />

          {/* Design Studio Routes */}
          <Route
            path="/design-studio"
            element={<ProtectedRoute><DesignStudioProjects /></ProtectedRoute>}
          />
          <Route
            path="/design-studio/canvas"
            element={<ProtectedRoute><DesignStudio /></ProtectedRoute>}
          />
          <Route
            path="/design"
            element={<ProtectedRoute><DesignStudioProjects /></ProtectedRoute>}
          />

          {/* User Management Routes */}
          <Route
            path="/users"
            element={
              <ProtectedRoute>
                <Users />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <Admin />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute>
                <Admin />
              </ProtectedRoute>
            }
          />

          {/* Integration Routes */}
          <Route
            path="/integrations"
            element={
              <ProtectedRoute>
                <Integrations />
              </ProtectedRoute>
            }
          />
          <Route
            path="/integrations/*"
            element={
              <ProtectedRoute>
                <Integrations />
              </ProtectedRoute>
            }
          />

          {/* Default Routes */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default AppRoutes;
