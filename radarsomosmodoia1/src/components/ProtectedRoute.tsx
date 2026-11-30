import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { session, perfil, empresa, loading, error, signOut } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B1320] flex flex-col items-center justify-center px-6 text-white">
        <img
          src="/assets/logo-radar-claro.png"
          alt="Radar de Reseñas"
          className="h-10 w-auto mb-6 opacity-90"
        />
        <div className="h-8 w-8 rounded-full border-2 border-[#008AFF]/30 border-t-[#008AFF] animate-spin mb-4" />
        <p className="text-sm text-slate-400">Cargando Dashboard Inteligente...</p>
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (error || !perfil || !empresa) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 shadow-sm text-center">
          <h2 className="text-xl font-bold text-slate-900 mb-2">
            No pudimos cargar tu perfil
          </h2>
          <p className="text-sm text-slate-600 mb-6">
            {error ||
              'Verifica que tu usuario tenga un registro activo en perfiles_usuarios y empresa asignada.'}
          </p>
          <button
            type="button"
            onClick={() => void signOut()}
            className="w-full py-2.5 px-4 rounded-xl bg-[#008AFF] hover:bg-[#006ED4] text-white font-semibold text-sm transition"
          >
            Volver a iniciar sesión
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
