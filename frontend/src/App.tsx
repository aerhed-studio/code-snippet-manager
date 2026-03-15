[complete contents]
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';

function ProtectedRoute({ children }: { children: JSX.Element }) {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? children : <Navigate to="/auth/login" replace />;
}

export default function App() {
  // Import components dynamically to avoid SSR issues
  const Login = React.lazy(() => import('./pages/auth/Login'));
  const Register = React.lazy(() => import('./pages/auth/Register'));
  const ForgotPassword = React.lazy(() => import('./pages/auth/ForgotPassword'));
  const SharedSnippet = React.lazy(() => import('./pages/SharedSnippet'));
  const Layout = React.lazy(() => import('./components/Layout'));
  const Dashboard = React.lazy(() => import('./pages/Dashboard'));
  const NewSnippet = React.lazy(() => import('./pages/NewSnippet'));
  const SnippetDetail = React.lazy(() => import('./pages/SnippetDetail'));
  const EditSnippet = React.lazy(() => import('./pages/EditSnippet'));
  const Settings = React.lazy(() => import('./pages/Settings'));

  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/auth/login" element={
          <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
            <Login />
          </React.Suspense>
        } />
        <Route path="/auth/register" element={
          <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
            <Register />
          </React.Suspense>
        } />
        <Route path="/auth/forgot-password" element={
          <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
            <ForgotPassword />
          </React.Suspense>
        } />
        <Route path="/share/:token" element={
          <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
            <SharedSnippet />
          </React.Suspense>
        } />
        
        {/* Protected */}
        <Route path="/" element={
          <ProtectedRoute>
            <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
              <Layout />
            </React.Suspense>
          </ProtectedRoute>
        }>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={
            <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
              <Dashboard />
            </React.Suspense>
          } />
          <Route path="snippets/new" element={
            <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
              <NewSnippet />
            </React.Suspense>
          } />
          <Route path="snippets/:id" element={
            <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
              <SnippetDetail />
            </React.Suspense>
          } />
          <Route path="snippets/:id/edit" element={
            <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
              <EditSnippet />
            </React.Suspense>
          } />
          <Route path="settings" element={
            <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
              <Settings />
            </React.Suspense>
          } />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}