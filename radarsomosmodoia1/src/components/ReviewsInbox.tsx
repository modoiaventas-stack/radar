import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Inbox,
  Lock,
  MessageCircle,
  Phone,
  Sparkles,
  Star,
  UserCheck,
} from 'lucide-react';
import type { EstadoResena, InboxTab, ResenaView } from '../types/database';
import type { PlanCapabilities } from '../utils/featureGating';
import { buildWhatsAppLink } from '../utils/csv';
import { NotesDrawerModal } from './NotesDrawerModal';

interface ReviewsInboxProps {
  resenas: ResenaView[];
  loading: boolean;
  updatingId: string | null;
  capabilities: PlanCapabilities;
  onUpdateEstado: (resenaId: string, nextEstado: EstadoResena) => Promise<string | null>;
  onUpdateNotas: (resenaId: string, notas: string) => Promise<string | null>;
}

const ESTADO_STYLE: Record<EstadoResena, { label: string; className: string }> = {
  pendiente: {
    label: 'Pendiente',
    className: 'bg-red-50 text-red-700 border border-red-200',
  },
  en_gestion: {
    label: 'En gestión',
    className: 'bg-amber-50 text-amber-700 border border-amber-200',
  },
  resuelto: {
    label: 'Resuelto',
    className: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  },
  no_aplica: {
    label: 'No aplica',
    className: 'bg-slate-100 text-slate-600 border border-slate-200',
  },
};

export function ReviewsInbox({
  resenas,
  loading,
  updatingId,
  capabilities,
  onUpdateEstado,
  onUpdateNotas,
}: ReviewsInboxProps) {
  const [activeTab, setActiveTab] = useState<InboxTab>('por_atender');
  const [notesTarget, setNotesTarget] = useState<ResenaView | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const counts = useMemo(() => {
    const porAtender = resenas.filter(
      (r) => r.calificacion <= 3 && (r.estado === 'pendiente' || r.estado === 'en_gestion')
    ).length;
    const resueltas = resenas.filter((r) => r.estado === 'resuelto').length;
    return {
      porAtender,
      resueltas,
      historial: resenas.length,
    };
  }, [resenas]);

  const filteredList = useMemo(() => {
    if (activeTab === 'por_atender') {
      return resenas.filter(
        (r) => r.calificacion <= 3 && (r.estado === 'pendiente' || r.estado === 'en_gestion')
      );
    }
    if (activeTab === 'resueltas') {
      return resenas.filter((r) => r.estado === 'resuelto');
    }
    return resenas;
  }, [resenas, activeTab]);

  const handleEstadoChange = async (resenaId: string, nextEstado: EstadoResena) => {
    setActionError(null);
    const err = await onUpdateEstado(resenaId, nextEstado);
    if (err) setActionError(err);
  };

  return (
    <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
      {/* Header & Tabs */}
      <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Bandeja de Reseñas y Quejas</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Visualiza las experiencias reportadas y coordina la respuesta operativa de tu equipo
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('por_atender')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'por_atender'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>Por atender</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                counts.porAtender > 0 ? 'bg-red-100 text-red-700' : 'bg-slate-200 text-slate-600'
              }`}
            >
              {counts.porAtender}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('resueltas')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'resueltas'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>Resueltas</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">
              {counts.resueltas}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('historial')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'historial'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>Historial completo</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-700">
              {counts.historial}
            </span>
          </button>
        </div>
      </div>

      {actionError && (
        <div className="mx-6 mt-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-700">
          {actionError}
        </div>
      )}

      {/* Body */}
      <div className="p-5 sm:p-6">
        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 p-5 animate-pulse space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="h-5 w-44 bg-slate-200 rounded" />
                  <div className="h-5 w-24 bg-slate-100 rounded-full" />
                </div>
                <div className="h-4 w-full bg-slate-100 rounded" />
                <div className="h-4 w-2/3 bg-slate-100 rounded" />
              </div>
            ))}
          </div>
        ) : filteredList.length === 0 ? (
          <div className="py-12 px-4 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200">
            <Inbox className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-800">
              {activeTab === 'por_atender'
                ? 'No hay quejas pendientes por atender'
                : activeTab === 'resueltas'
                ? 'Aún no hay casos marcados como resueltos'
                : 'No hay reseñas registradas en este filtro'}
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Cuando ingresen nuevas encuestas desde tus sedes en el rango seleccionado, aparecerán aquí automáticamente.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredList.map((r) => {
              const isComplaint = r.calificacion <= 3;
              const estadoBadge = ESTADO_STYLE[r.estado] ?? ESTADO_STYLE.pendiente;
              const waUrl = buildWhatsAppLink(r);
              const isUpdating = updatingId === r.id;

              return (
                <article
                  key={r.id}
                  className={`rounded-2xl border p-4 sm:p-5 transition ${
                    isComplaint && r.estado === 'pendiente'
                      ? 'border-red-200/80 bg-red-50/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  {/* Top metadata row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Rating */}
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${
                          isComplaint
                            ? 'bg-red-100 text-red-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        <Star className="w-3.5 h-3.5 fill-current" />
                        {r.calificacion} / 5
                      </span>

                      {/* Sede */}
                      <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700">
                        {r.sede_nombre}
                      </span>

                      {/* Categoría */}
                      {r.categoria_ia && (
                        <span className="px-2.5 py-1 rounded-lg text-xs font-medium bg-[#008AFF]/10 text-[#006ED4]">
                          {r.categoria_ia}
                        </span>
                      )}

                      {/* Fue a Google */}
                      {r.fue_a_google && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <ExternalLink className="w-3 h-3" />
                          Redirigido a Google
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${estadoBadge.className}`}
                      >
                        {estadoBadge.label}
                      </span>
                      <span className="text-xs text-slate-400">
                        {new Date(r.created_at).toLocaleString('es-CO', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>

                  {/* Client & Comment */}
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                      <span>
                        <strong className="text-slate-800">Cliente:</strong>{' '}
                        {r.nombre_cliente || 'No especificado'}
                      </span>
                      {r.telefono_cliente && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="w-3 h-3 text-slate-400" />
                          {r.telefono_cliente}
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-slate-800 leading-relaxed bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-2.5">
                      {r.comentario ? `“${r.comentario}”` : 'El cliente no dejó comentario adicional.'}
                    </p>
                  </div>

                  {/* Operational controls OR Plan Básico upgrade banner for 1–3★ complaints */}
                  {isComplaint && (
                    <div className="mt-4 pt-3.5 border-t border-slate-100">
                      {capabilities.isBasico ? (
                        <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-600">
                          <div className="flex items-center gap-2">
                            <Lock className="w-4 h-4 text-[#008AFF] flex-shrink-0" />
                            <span>
                              Actualiza al <strong>Plan Medio</strong> para gestionar estados de quejas y contactar clientes en 1 clic.
                            </span>
                          </div>
                          <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#008AFF]/10 text-[#006ED4] font-bold whitespace-nowrap">
                            <Sparkles className="w-3 h-3" />
                            Plan Medio
                          </span>
                        </div>
                      ) : (
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                          {/* Workflow state buttons + WhatsApp + Notes */}
                          <div className="flex flex-wrap items-center gap-2">
                            <div className="inline-flex items-center rounded-xl bg-slate-100 p-1 border border-slate-200">
                              {(
                                [
                                  { id: 'pendiente', label: 'Pendiente' },
                                  { id: 'en_gestion', label: 'En gestión' },
                                  { id: 'resuelto', label: 'Resuelto' },
                                ] as Array<{ id: EstadoResena; label: string }>
                              ).map((st) => {
                                const isCurrent = r.estado === st.id;
                                return (
                                  <button
                                    key={st.id}
                                    type="button"
                                    disabled={isUpdating || isCurrent}
                                    onClick={() => void handleEstadoChange(r.id, st.id)}
                                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                                      isCurrent
                                        ? 'bg-white text-slate-900 shadow-sm'
                                        : 'text-slate-600 hover:text-slate-900 disabled:opacity-50'
                                    }`}
                                  >
                                    {st.label}
                                  </button>
                                );
                              })}
                            </div>

                            {waUrl && (
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition shadow-sm"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                WhatsApp
                              </a>
                            )}

                            <button
                              type="button"
                              onClick={() => setNotesTarget(r)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
                            >
                              <FileText className="w-3.5 h-3.5 text-[#008AFF]" />
                              {r.notas_internas ? 'Ver / editar notas' : 'Agregar nota'}
                            </button>
                          </div>

                          {/* Traceability */}
                          <div className="text-xs text-slate-500 flex items-center gap-1.5">
                            {r.gestionado_por ? (
                              <>
                                {r.estado === 'resuelto' ? (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                                ) : (
                                  <UserCheck className="w-3.5 h-3.5 text-[#008AFF] flex-shrink-0" />
                                )}
                                <span>
                                  Gestionado por{' '}
                                  <strong className="text-slate-700">
                                    {r.gestor_nombre || 'Equipo'}
                                  </strong>
                                  {r.fecha_resolucion && (
                                    <>
                                      {' '}
                                      el{' '}
                                      {new Date(r.fecha_resolucion).toLocaleDateString('es-CO', {
                                        day: '2-digit',
                                        month: 'short',
                                        year: 'numeric',
                                      })}
                                    </>
                                  )}
                                </span>
                              </>
                            ) : (
                              <>
                                <Clock className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                                <span>Sin gestión registrada aún</span>
                              </>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Inline preview of internal note if present in Medio/Enterprise */}
                      {!capabilities.isBasico && r.notas_internas && (
                        <div className="mt-2.5 text-xs text-slate-600 bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-2">
                          <strong className="text-slate-700">Nota interna:</strong> {r.notas_internas}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal de Notas Internas */}
      <NotesDrawerModal
        resena={notesTarget}
        saving={Boolean(notesTarget && updatingId === notesTarget.id)}
        onClose={() => setNotesTarget(null)}
        onSave={onUpdateNotas}
      />
    </section>
  );
}
