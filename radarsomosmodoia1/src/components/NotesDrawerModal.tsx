import React, { useEffect, useState } from 'react';
import { Clock, Save, Star, UserCheck, X } from 'lucide-react';
import type { ResenaView } from '../types/database';

interface NotesDrawerModalProps {
  resena: ResenaView | null;
  saving: boolean;
  onClose: () => void;
  onSave: (resenaId: string, notas: string) => Promise<string | null>;
}

export function NotesDrawerModal({ resena, saving, onClose, onSave }: NotesDrawerModalProps) {
  const [notas, setNotas] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setNotas(resena?.notas_internas || '');
    setErrorMsg(null);
  }, [resena]);

  if (!resena) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const err = await onSave(resena.id, notas.trim());
    if (err) {
      setErrorMsg(err);
    } else {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notesModalTitle"
    >
      <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        <div className="px-6 py-4 bg-[#0B1320] text-white flex items-center justify-between">
          <div>
            <h3 id="notesModalTitle" className="text-base font-bold">
              Notas internas y seguimiento
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {resena.sede_nombre} · {new Date(resena.created_at).toLocaleString('es-CO')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
            aria-label="Cerrar ventana"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="p-6 space-y-4">
          {/* Resumen del caso */}
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-800">
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                {resena.calificacion} / 5 · {resena.nombre_cliente || 'Cliente anónimo'}
              </span>
              {resena.categoria_ia && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-200 text-slate-700">
                  {resena.categoria_ia}
                </span>
              )}
            </div>
            <p className="text-sm text-slate-700 italic">
              “{resena.comentario || 'Sin comentario escrito.'}”
            </p>
          </div>

          {/* Trazabilidad si existe */}
          {resena.gestionado_por && (
            <div className="flex items-center gap-2 text-xs text-slate-600 bg-[#008AFF]/5 border border-[#008AFF]/20 rounded-xl px-3.5 py-2.5">
              <UserCheck className="w-4 h-4 text-[#008AFF] flex-shrink-0" />
              <span>
                Gestionado por <strong>{resena.gestor_nombre || 'Equipo'}</strong>
                {resena.fecha_resolucion ? (
                  <>
                    {' '}
                    el{' '}
                    <strong>{new Date(resena.fecha_resolucion).toLocaleString('es-CO')}</strong>
                  </>
                ) : (
                  <span className="inline-flex items-center gap-1 ml-1 text-slate-500">
                    <Clock className="w-3 h-3" /> (en seguimiento)
                  </span>
                )}
              </span>
            </div>
          )}

          <div>
            <label
              htmlFor="notasInternasTextarea"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Registro de acciones del plan de contingencia
            </label>
            <textarea
              id="notasInternasTextarea"
              rows={4}
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              placeholder="Ej. Se contactó al cliente, se ofreció reposición en mesa y se reportó ajuste al líder de turno..."
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#008AFF] focus:ring-2 focus:ring-[#008AFF]/20 focus:outline-none"
            />
          </div>

          {errorMsg && (
            <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {errorMsg}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#008AFF] hover:bg-[#006ED4] disabled:opacity-60 text-white text-sm font-semibold transition"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Guardando...' : 'Guardar nota'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
