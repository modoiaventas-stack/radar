import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Download,
  ExternalLink,
  Lock,
  MessageSquare,
  Star,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../contexts/AuthContext';
import { useWorkspaceFilters } from '../contexts/WorkspaceFiltersContext';
import { useResenas } from '../hooks/useResenas';
import { buildSedeComparativa, filterResenasByTime } from '../utils/analytics';
import { downloadResenasCsv } from '../utils/csv';

export function ComparativaPage() {
  const { empresa } = useAuth();
  const { visibleSedes, timeFilter, capabilities } = useWorkspaceFilters();
  const { resenas, loading, error } = useResenas();

  const visibleSedeIds = useMemo(() => new Set(visibleSedes.map((s) => s.id)), [visibleSedes]);

  const timeFilteredResenas = useMemo(() => {
    const scoped = resenas.filter((r) => visibleSedeIds.has(r.sede_id));
    return filterResenasByTime(scoped, timeFilter);
  }, [resenas, visibleSedeIds, timeFilter]);

  const metrics = useMemo(
    () => buildSedeComparativa(visibleSedes, timeFilteredResenas),
    [visibleSedes, timeFilteredResenas]
  );

  // Feature Gating estricto para Plan Básico
  if (!capabilities.canAccessComparativa) {
    return (
      <div className="max-w-2xl mx-auto my-8 bg-white border border-slate-200 rounded-3xl p-8 sm:p-10 text-center shadow-sm">
        <div className="w-14 h-14 rounded-2xl bg-[#008AFF]/10 text-[#008AFF] flex items-center justify-center mx-auto mb-5">
          <Lock className="w-7 h-7" />
        </div>
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#008AFF]/10 text-[#006ED4] mb-3">
          Disponible desde Plan Medio
        </span>
        <h2 className="text-2xl font-extrabold text-slate-900 font-heading">
          Comparativa entre Sedes
        </h2>
        <p className="text-sm text-slate-600 mt-3 leading-relaxed">
          Tu cuenta opera actualmente con <strong>Plan Básico</strong> (1 sede). Actualiza al{' '}
          <strong>Plan Medio</strong> o <strong>Enterprise</strong> para comparar calificación promedio,
          redirección a Google y quejas pendientes entre todas tus sedes en tiempo real.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/app"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver al Panel Principal
          </Link>
          <a
            href="/#precios"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#008AFF] hover:bg-[#006ED4] text-white text-sm font-semibold transition"
          >
            Ver Planes
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs sm:text-sm text-slate-600">
          Comparando <strong className="text-slate-900">{visibleSedes.length}</strong>{' '}
          {visibleSedes.length === 1 ? 'sede' : 'sedes'} en el periodo seleccionado.
        </p>
        <button
          type="button"
          disabled={loading || timeFilteredResenas.length === 0}
          onClick={() => downloadResenasCsv(timeFilteredResenas, `${empresa?.nombre || 'empresa'}-comparativa`)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B1320] hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-semibold transition shadow-sm"
        >
          <Download className="w-3.5 h-3.5" />
          Descargar CSV
        </button>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 border border-red-200 p-4 flex items-start gap-3 text-sm text-red-700">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Tarjetas comparativas por sede */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="bg-white border border-slate-200 rounded-2xl p-5 animate-pulse space-y-4">
              <div className="h-5 w-36 bg-slate-200 rounded" />
              <div className="grid grid-cols-2 gap-3">
                <div className="h-14 bg-slate-100 rounded-xl" />
                <div className="h-14 bg-slate-100 rounded-xl" />
                <div className="h-14 bg-slate-100 rounded-xl" />
                <div className="h-14 bg-slate-100 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      ) : metrics.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
          No hay sedes registradas para comparar.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {metrics.map((m) => (
              <div
                key={m.sedeId}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:border-[#008AFF]/40 transition"
              >
                <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
                  <h3 className="text-base font-bold text-slate-900 truncate">{m.sedeNombre}</h3>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                    {m.totalResenas > 0 ? m.calificacionPromedio.toFixed(1) : '—'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-50 p-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                      <MessageSquare className="w-3.5 h-3.5 text-[#008AFF]" />
                      Total Reseñas
                    </div>
                    <div className="text-xl font-extrabold text-slate-900 mt-1 font-heading">
                      {m.totalResenas}
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                      <ExternalLink className="w-3.5 h-3.5 text-emerald-600" />
                      Redirección Google
                    </div>
                    <div className="text-xl font-extrabold text-emerald-700 mt-1 font-heading">
                      {m.tasaRedireccionGoogle}%
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                      <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
                      Quejas Pendientes
                    </div>
                    <div
                      className={`text-xl font-extrabold mt-1 font-heading ${
                        m.quejasPendientes > 0 ? 'text-red-600' : 'text-slate-900'
                      }`}
                    >
                      {m.quejasPendientes}
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                      <BarChart3 className="w-3.5 h-3.5 text-slate-600" />
                      Total Quejas (1–3★)
                    </div>
                    <div className="text-xl font-extrabold text-slate-900 mt-1 font-heading">
                      {m.quejasTotales}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Gráfico de barras agrupado */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="mb-4">
              <h2 className="text-base font-bold text-slate-900">
                Desempeño comparado por sede
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Comparación de Calificación Promedio (escala derecha 0–5★), Total Reseñas, % Redirección a Google y Quejas Pendientes
              </p>
            </div>

            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics} margin={{ top: 10, right: 16, left: -12, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="sedeNombre"
                    tick={{ fontSize: 12, fill: '#334155', fontWeight: 600 }}
                    axisLine={{ stroke: '#E2E8F0' }}
                    tickLine={false}
                  />
                  <YAxis
                    yAxisId="left"
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    domain={[0, 5]}
                    tick={{ fontSize: 11, fill: '#D97706' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E2E8F0',
                      boxShadow: '0 10px 25px rgba(15,23,42,0.08)',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Bar
                    yAxisId="right"
                    dataKey="calificacionPromedio"
                    name="Calificación Promedio (★)"
                    fill="#F59E0B"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={28}
                  />
                  <Bar
                    yAxisId="left"
                    dataKey="totalResenas"
                    name="Total Reseñas"
                    fill="#008AFF"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={28}
                  />
                  <Bar
                    yAxisId="left"
                    dataKey="tasaRedireccionGoogle"
                    name="% Redirección a Google"
                    fill="#10B981"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={28}
                  />
                  <Bar
                    yAxisId="left"
                    dataKey="quejasPendientes"
                    name="Quejas Pendientes"
                    fill="#EF4444"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={28}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
