import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { CategoryDistributionPoint, DailyEvolutionPoint } from '../utils/analytics';

interface DashboardChartsProps {
  dailyEvolution: DailyEvolutionPoint[];
  categoryDistribution: CategoryDistributionPoint[];
  loading: boolean;
}

const CATEGORY_COLORS = [
  '#008AFF',
  '#38BDF8',
  '#10B981',
  '#F59E0B',
  '#6366F1',
  '#EC4899',
  '#64748B',
  '#14B8A6',
];

export function DashboardCharts({
  dailyEvolution,
  categoryDistribution,
  loading,
}: DashboardChartsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {Array.from({ length: 2 }).map((_, i) => (
          <div
            key={i}
            className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm animate-pulse"
          >
            <div className="h-4 w-48 bg-slate-200 rounded mb-2" />
            <div className="h-3 w-64 bg-slate-100 rounded mb-6" />
            <div className="h-64 bg-slate-100 rounded-xl" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Gráfica 1: Evolución diaria Elogios vs Quejas */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900">
            Evolución diaria: Elogios vs. Quejas
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Comparación diaria entre calificaciones positivas (4–5★) e interceptadas (1–3★)
          </p>
        </div>

        {dailyEvolution.length === 0 ? (
          <div className="h-64 flex items-center justify-center rounded-xl bg-slate-50 border border-dashed border-slate-200 text-sm text-slate-500">
            No hay registros en este rango de fechas para graficar.
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyEvolution} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="fechaLabel"
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#64748B' }}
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
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                <Bar
                  dataKey="elogios"
                  name="Elogios (4–5★)"
                  fill="#10B981"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={32}
                />
                <Bar
                  dataKey="quejas"
                  name="Quejas (1–3★)"
                  fill="#EF4444"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={32}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Gráfica 2: Distribución por categoria_ia */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900">
            Distribución por categoría
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Frecuencia de motivos reportados para respaldar decisiones operativas
          </p>
        </div>

        {categoryDistribution.length === 0 ? (
          <div className="h-64 flex items-center justify-center rounded-xl bg-slate-50 border border-dashed border-slate-200 text-sm text-slate-500">
            Sin categorías registradas en el periodo seleccionado.
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryDistribution}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 8, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="categoria"
                  width={120}
                  tick={{ fontSize: 11, fill: '#334155', fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value: number, _name: string, props: { payload?: CategoryDistributionPoint }) => [
                    `${value} (${props.payload?.porcentaje ?? 0}%)`,
                    'Reseñas',
                  ]}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 10px 25px rgba(15,23,42,0.08)',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="cantidad" name="Reseñas" radius={[0, 6, 6, 0]} maxBarSize={24}>
                  {categoryDistribution.map((entry, idx) => (
                    <Cell
                      key={entry.categoria}
                      fill={CATEGORY_COLORS[idx % CATEGORY_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
