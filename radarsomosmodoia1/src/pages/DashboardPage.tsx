import { useMemo } from 'react';
import { AlertCircle, Download, RefreshCw } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useWorkspaceFilters } from '../contexts/WorkspaceFiltersContext';
import { useResenas } from '../hooks/useResenas';
import {
  buildCategoryDistribution,
  buildDailyEvolution,
  computeDashboardKPIs,
  filterResenasByTime,
} from '../utils/analytics';
import { downloadResenasCsv } from '../utils/csv';
import { KpiCards } from '../components/KpiCards';
import { DashboardCharts } from '../components/DashboardCharts';
import { ReviewsInbox } from '../components/ReviewsInbox';

export function DashboardPage() {
  const { empresa } = useAuth();
  const { selectedSedeId, timeFilter, visibleSedes, capabilities } = useWorkspaceFilters();
  const { resenas, loading, error, updatingId, refetch, updateEstado, updateNotas } = useResenas();

  const visibleSedeIds = useMemo(() => new Set(visibleSedes.map((s) => s.id)), [visibleSedes]);

  const filteredResenas = useMemo(() => {
    const scopedByVisibleSedes = resenas.filter((r) => visibleSedeIds.has(r.sede_id));
    const scopedBySelection =
      selectedSedeId === 'all'
        ? scopedByVisibleSedes
        : scopedByVisibleSedes.filter((r) => r.sede_id === selectedSedeId);

    return filterResenasByTime(scopedBySelection, timeFilter);
  }, [resenas, visibleSedeIds, selectedSedeId, timeFilter]);

  const kpis = useMemo(() => computeDashboardKPIs(filteredResenas), [filteredResenas]);
  const dailyEvolution = useMemo(() => buildDailyEvolution(filteredResenas), [filteredResenas]);
  const categoryDistribution = useMemo(
    () => buildCategoryDistribution(filteredResenas),
    [filteredResenas]
  );

  return (
    <div className="space-y-6">
      {/* Barra superior de acciones */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs sm:text-sm text-slate-600">
          Mostrando <strong className="text-slate-900">{filteredResenas.length}</strong>{' '}
          {filteredResenas.length === 1 ? 'interacción' : 'interacciones'} en el periodo actual.
        </p>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void refetch()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Actualizar
          </button>

          <button
            type="button"
            disabled={loading || filteredResenas.length === 0}
            onClick={() => downloadResenasCsv(filteredResenas, empresa?.nombre || 'empresa')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B1320] hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-semibold transition shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            Descargar CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 border border-red-200 p-4 flex items-start gap-3 text-sm text-red-700">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Error al consultar los datos</p>
            <p className="text-xs mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* 4 KPI Cards */}
      <KpiCards kpis={kpis} loading={loading} />

      {/* 2 Gráficas Recharts */}
      <DashboardCharts
        dailyEvolution={dailyEvolution}
        categoryDistribution={categoryDistribution}
        loading={loading}
      />

      {/* Bandeja de Reseñas y Quejas */}
      <ReviewsInbox
        resenas={filteredResenas}
        loading={loading}
        updatingId={updatingId}
        capabilities={capabilities}
        onUpdateEstado={updateEstado}
        onUpdateNotas={updateNotas}
      />
    </div>
  );
}
