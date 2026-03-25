import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/features/auth/AuthContext';
import MainLayout, { ProtectedRoute } from '@/components/layout/MainLayout';
import LoginPage from '@/features/auth/LoginPage';
import DashboardPage from '@/features/dashboard/DashboardPage';
import CasosListPage from '@/features/casos/CasosListPage';
import CasoDetailPage from '@/features/casos/CasoDetailPage';
import CasoFormPage from '@/features/casos/CasoFormPage';
import EquiposListPage from '@/features/hardware/EquiposListPage';
import UsuariosPage from '@/features/seguridad/UsuariosPage';
import RolesPage from '@/features/seguridad/RolesPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (failureCount, error: unknown) => {
        // Don't retry on 401/403/404
        const status = (error as { response?: { status?: number } })?.response?.status;
        if (status === 401 || status === 403 || status === 404) return false;
        return failureCount < 2;
      },
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<MainLayout />}>
                <Route index element={<DashboardPage />} />
                <Route path="casos" element={<CasosListPage />} />
                <Route path="casos/nuevo" element={<CasoFormPage />} />
                <Route path="casos/:id" element={<CasoDetailPage />} />
                <Route path="casos/:id/editar" element={<CasoFormPage />} />
                <Route path="equipos" element={<EquiposListPage />} />
                <Route path="seguridad/usuarios" element={<UsuariosPage />} />
                <Route path="seguridad/roles" element={<RolesPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
        <Toaster
          position="top-right"
          richColors
          closeButton
          toastOptions={{
            style: { borderRadius: '8px', fontFamily: 'Inter, sans-serif' },
            duration: 4000,
          }}
        />
        <ReactQueryDevtools initialIsOpen={false} />
      </AuthProvider>
    </QueryClientProvider>
  );
}
