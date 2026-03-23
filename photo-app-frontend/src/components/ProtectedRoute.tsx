import { useAuth } from '@/hooks/useAuth';
import type { ProtectedRouteProps } from '@/types/auth';
import { Loader2 } from 'lucide-react';
import { Navigate } from 'react-router-dom';

export function ProtectedRoute({
  children,
  requireAdmin = false,
}: ProtectedRouteProps) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && user.role !== 'admin') {
    return <Navigate to="/promotor" replace />;
  }

  return <>{children}</>;
}

export function LoadingScreen() {
  return (
    <div className="flex items-center justify-center w-full h-full bg-nex-bg">
      <Loader2 size={24} className="animate-spin text-nex-btn" />
    </div>
  );
}
