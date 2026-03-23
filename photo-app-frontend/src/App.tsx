import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { useAuth } from './hooks/useAuth';

import LoginPage from './pages/LoginPage';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import HomeScreen from './pages/HomeScreen';
import CaptureScreen from './pages/CaptureScreen';
import ReviewScreen from './pages/ReviewScreen';
import DoneScreen from './pages/DoneScreen';
import AdminPanelScreen from './pages/AdminPanel';

function RootRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return (
    <Navigate to={user.role === 'admin' ? '/admin' : '/promotor'} replace />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </AuthProvider>
  );
}

function AppLayout() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        alignItems: isAdmin ? 'flex-start' : 'center',
        justifyContent: 'center',
        background: isAdmin ? '#F0EFED' : '#1A1A1A',
        width: '100%',
      }}
    >
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/login" element={<LoginPage />} />

        <Route
          path="/promotor"
          element={
            <ProtectedRoute>
              <HomeScreen />
            </ProtectedRoute>
          }
        />
        <Route
          path="/promotor/capture"
          element={
            <ProtectedRoute>
              <CaptureScreen />
            </ProtectedRoute>
          }
        />
        <Route
          path="/promotor/review"
          element={
            <ProtectedRoute>
              <ReviewScreen />
            </ProtectedRoute>
          }
        />
        <Route
          path="/promotor/done"
          element={
            <ProtectedRoute>
              <DoneScreen />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute requireAdmin>
              <AdminPanelScreen />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
