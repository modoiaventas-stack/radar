import { AlertTriangle, ExternalLink, MessageSquare, Star } from 'lucide-react';
import type { DashboardKPIs } from '../utils/analytics';

interface KpiCardsProps {
  kpis: DashboardKPIs;
  loading: boolean;
}

export function KpiCards({ kpis, loading }: KpiCardsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm animate-pulse"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="h-3.5 w-28 bg-slate-200 rounded" />
              <div className="h-9 w-9 bg-slate-100 rounded-xl" />
            </div>
            <div className="h-8 w-20 bg-slate-200 rounded mb-2" />
            <div className="h-3 w-36 bg-slate-100 rounded" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {/* KPI 1: Calificación Promedio */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:border-[#008AFF]/40 transition">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Calificación Promedio
          </span>
          <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center">
            <Star className="w-5 h-5 fill-amber-400" />
          </div>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-extrabold text-slate-900 font-heading">
            {kpis.totalInteracciones > 0 ? kpis.calificacionPromedio.toFixed(1) : '—'}
          </span>
          <span className="text-sm font-semibold text-slate-400">/ 5.0</span>
        </div>
        <p className="mt-1.5 text-xs text-slate-500">
          Promedio en el periodo seleccionado
        </p>
      </div>

      {/* KPI 2: Total Interacciones */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:border-[#008AFF]/40 transition">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Total Interacciones
          </span>
          <div className="w-9 h-9 rounded-xl bg-[#008AFF]/10 text-[#008AFF] flex items-center justify-center">
            <MessageSquare className="w-5 h-5" />
          </div>
        </div>
        <div className="text-3xl font-extrabold text-slate-900 font-heading">
          {kpis.totalInteracciones}
        </div>
        <p className="mt-1.5 text-xs text-slate-500">
          Encuestas registradas en el Dashboard
        </p>
      </div>

      {/* KPI 3: Tasa Redirección a Google */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:border-[#008AFF]/40 transition">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Redirección a Google
          </span>
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <ExternalLink className="w-5 h-5" />
          </div>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-extrabold text-slate-900 font-heading">
            {kpis.elegiblesGoogleCount > 0 ? `${kpis.tasaRedireccionGoogle}%` : '—'}
          </span>
        </div>
        <p className="mt-1.5 text-xs text-slate-500">
          De {kpis.elegiblesGoogleCount} reseñas positivas (4–5★)
        </p>
      </div>

      {/* KPI 4: Alertas Interceptadas */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:border-[#008AFF]/40 transition">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Alertas Interceptadas
          </span>
          <div className="w-9 h-9 rounded-xl bg-red-50 text-red-500 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
        <div className="flex items-baseline gap-2.5">
          <span className="text-3xl font-extrabold text-slate-900 font-heading">
            {kpis.alertasInterceptadas}
          </span>
          {kpis.alertasPendientes > 0 ? (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-700">
              {kpis.alertasPendientes} pendientes
            </span>
          ) : (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
              0 pendientes
            </span>
          )}
        </div>
        <p className="mt-1.5 text-xs text-slate-500">
          Calificaciones de 1 a 3★ para contingencia
        </p>
      </div>
    </div>
  );
}
