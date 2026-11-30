import type {
  ResenaView,
  Sede,
  SedeComparativaMetric,
  TimeFilter,
} from '../types/database';

export interface DashboardKPIs {
  calificacionPromedio: number;
  totalInteracciones: number;
  tasaRedireccionGoogle: number;
  elegiblesGoogleCount: number;
  alertasInterceptadas: number;
  alertasPendientes: number;
}

export interface DailyEvolutionPoint {
  fechaKey: string;
  fechaLabel: string;
  elogios: number;
  quejas: number;
}

export interface CategoryDistributionPoint {
  categoria: string;
  cantidad: number;
  porcentaje: number;
}

export function filterResenasByTime(resenas: ResenaView[], timeFilter: TimeFilter): ResenaView[] {
  if (timeFilter === 'todo') return resenas;

  const now = new Date();
  let startMs: number;

  if (timeFilter === 'hoy') {
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    startMs = startOfDay.getTime();
  } else if (timeFilter === '7d') {
    startMs = now.getTime() - 7 * 24 * 60 * 60 * 1000;
  } else {
    startMs = now.getTime() - 30 * 24 * 60 * 60 * 1000;
  }

  return resenas.filter((r) => new Date(r.created_at).getTime() >= startMs);
}

export function computeDashboardKPIs(resenas: ResenaView[]): DashboardKPIs {
  const totalInteracciones = resenas.length;

  if (totalInteracciones === 0) {
    return {
      calificacionPromedio: 0,
      totalInteracciones: 0,
      tasaRedireccionGoogle: 0,
      elegiblesGoogleCount: 0,
      alertasInterceptadas: 0,
      alertasPendientes: 0,
    };
  }

  const sumCalif = resenas.reduce((acc, r) => acc + r.calificacion, 0);
  const calificacionPromedio = Number((sumCalif / totalInteracciones).toFixed(2));

  const positivas = resenas.filter((r) => r.calificacion >= 4);
  const redireccionadas = positivas.filter((r) => r.fue_a_google);
  const tasaRedireccionGoogle =
    positivas.length > 0
      ? Math.round((redireccionadas.length / positivas.length) * 100)
      : 0;

  const alertas = resenas.filter((r) => r.calificacion <= 3);
  const alertasPendientes = alertas.filter((r) => r.estado === 'pendiente').length;

  return {
    calificacionPromedio,
    totalInteracciones,
    tasaRedireccionGoogle,
    elegiblesGoogleCount: positivas.length,
    alertasInterceptadas: alertas.length,
    alertasPendientes,
  };
}

export function buildDailyEvolution(resenas: ResenaView[]): DailyEvolutionPoint[] {
  const buckets = new Map<string, { elogios: number; quejas: number; ts: number }>();

  for (const r of resenas) {
    const d = new Date(r.created_at);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;

    const entry = buckets.get(key) ?? {
      elogios: 0,
      quejas: 0,
      ts: new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(),
    };

    if (r.calificacion >= 4) {
      entry.elogios += 1;
    } else {
      entry.quejas += 1;
    }

    buckets.set(key, entry);
  }

  return Array.from(buckets.entries())
    .sort((a, b) => a[1].ts - b[1].ts)
    .map(([fechaKey, val]) => {
      const d = new Date(val.ts);
      const fechaLabel = d.toLocaleDateString('es-CO', {
        day: '2-digit',
        month: 'short',
      });
      return {
        fechaKey,
        fechaLabel,
        elogios: val.elogios,
        quejas: val.quejas,
      };
    });
}

export function buildCategoryDistribution(resenas: ResenaView[]): CategoryDistributionPoint[] {
  if (resenas.length === 0) return [];

  const counts = new Map<string, number>();
  for (const r of resenas) {
    const label = (r.categoria_ia || '').trim() || 'Sin categoría';
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .map(([categoria, cantidad]) => ({
      categoria,
      cantidad,
      porcentaje: Math.round((cantidad / resenas.length) * 100),
    }))
    .sort((a, b) => b.cantidad - a.cantidad)
    .slice(0, 8);
}

export function buildSedeComparativa(
  sedes: Sede[],
  resenas: ResenaView[]
): SedeComparativaMetric[] {
  return sedes.map((sede) => {
    const subset = resenas.filter((r) => r.sede_id === sede.id);
    const kpis = computeDashboardKPIs(subset);

    return {
      sedeId: sede.id,
      sedeNombre: sede.nombre,
      calificacionPromedio: kpis.calificacionPromedio,
      totalResenas: kpis.totalInteracciones,
      tasaRedireccionGoogle: kpis.tasaRedireccionGoogle,
      quejasPendientes: kpis.alertasPendientes,
      quejasTotales: kpis.alertasInterceptadas,
    };
  });
}
