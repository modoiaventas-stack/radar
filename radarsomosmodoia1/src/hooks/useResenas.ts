import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { EstadoResena, Resena, ResenaView } from '../types/database';
import { useAuth } from '../contexts/AuthContext';

export function useResenas() {
  const { user, empresa, sedes, gestoresMap } = useAuth();
  const [rawResenas, setRawResenas] = useState<Resena[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const sedeIds = useMemo(() => sedes.map((s) => s.id), [sedes]);

  const sedeNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const s of sedes) {
      map[s.id] = s.nombre;
    }
    return map;
  }, [sedes]);

  const fetchResenas = useCallback(async () => {
    if (!supabase || !empresa) {
      setRawResenas([]);
      setLoading(false);
      return;
    }

    if (sedeIds.length === 0) {
      setRawResenas([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const { data, error: queryError } = await supabase
        .from('resenas')
        .select('*')
        .in('sede_id', sedeIds)
        .order('created_at', { ascending: false });

      if (queryError) {
        throw new Error(queryError.message || 'No se pudieron cargar las reseñas.');
      }

      setRawResenas((data as Resena[]) ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al consultar reseñas en Supabase.');
    } finally {
      setLoading(false);
    }
  }, [empresa, sedeIds]);

  useEffect(() => {
    void fetchResenas();
  }, [fetchResenas]);

  const resenas: ResenaView[] = useMemo(() => {
    return rawResenas.map((r) => ({
      ...r,
      sede_nombre: sedeNameMap[r.sede_id] || 'Sede sin nombre',
      gestor_nombre: r.gestionado_por ? gestoresMap[r.gestionado_por] || 'Equipo autorizado' : null,
    }));
  }, [rawResenas, sedeNameMap, gestoresMap]);

  const updateEstado = async (resenaId: string, nextEstado: EstadoResena): Promise<string | null> => {
    if (!supabase || !user) return 'Sesión no válida.';

    try {
      setUpdatingId(resenaId);
      const fechaResolucion = nextEstado === 'resuelto' ? new Date().toISOString() : null;

      const { data, error: updateError } = await supabase
        .from('resenas')
        .update({
          estado: nextEstado,
          gestionado_por: user.id,
          fecha_resolucion: fechaResolucion,
        })
        .eq('id', resenaId)
        .select('*')
        .single();

      if (updateError) {
        return updateError.message || 'No se pudo actualizar el estado.';
      }

      if (data) {
        setRawResenas((prev) => prev.map((item) => (item.id === resenaId ? (data as Resena) : item)));
      }
      return null;
    } catch (err) {
      return err instanceof Error ? err.message : 'Error actualizando el estado.';
    } finally {
      setUpdatingId(null);
    }
  };

  const updateNotas = async (resenaId: string, notasInternas: string): Promise<string | null> => {
    if (!supabase || !user) return 'Sesión no válida.';

    try {
      setUpdatingId(resenaId);

      const { data, error: updateError } = await supabase
        .from('resenas')
        .update({
          notas_internas: notasInternas,
          gestionado_por: user.id,
        })
        .eq('id', resenaId)
        .select('*')
        .single();

      if (updateError) {
        return updateError.message || 'No se pudieron guardar las notas.';
      }

      if (data) {
        setRawResenas((prev) => prev.map((item) => (item.id === resenaId ? (data as Resena) : item)));
      }
      return null;
    } catch (err) {
      return err instanceof Error ? err.message : 'Error guardando notas internas.';
    } finally {
      setUpdatingId(null);
    }
  };

  return {
    resenas,
    loading,
    error,
    updatingId,
    refetch: fetchResenas,
    updateEstado,
    updateNotas,
  };
}
