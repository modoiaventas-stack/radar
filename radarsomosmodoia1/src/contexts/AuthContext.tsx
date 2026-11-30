import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Empresa, PerfilUsuario, Sede } from '../types/database';

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  perfil: PerfilUsuario | null;
  empresa: Empresa | null;
  empresasDisponibles: Empresa[];
  sedes: Sede[];
  gestoresMap: Record<string, string>;
  loading: boolean;
  switchingEmpresa: boolean;
  error: string | null;
  isConfigured: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  switchEmpresa: (empresaId: string) => Promise<void>;
  refreshWorkspace: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [perfil, setPerfil] = useState<PerfilUsuario | null>(null);
  const [empresa, setEmpresa] = useState<Empresa | null>(null);
  const [empresasDisponibles, setEmpresasDisponibles] = useState<Empresa[]>([]);
  const [sedes, setSedes] = useState<Sede[]>([]);
  const [gestoresMap, setGestoresMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [switchingEmpresa, setSwitchingEmpresa] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadEmpresaData = useCallback(async (empresaId: string) => {
    if (!supabase) return;

    const [{ data: empresaRow, error: empError }, { data: sedesRows, error: sedesError }, { data: perfilesRows }] =
      await Promise.all([
        supabase.from('empresas').select('*').eq('id', empresaId).single(),
        supabase
          .from('sedes')
          .select('*')
          .eq('empresa_id', empresaId)
          .order('nombre', { ascending: true }),
        supabase
          .from('perfiles_usuarios')
          .select('id, nombre_completo')
          .eq('empresa_id', empresaId),
      ]);

    if (empError) {
      throw new Error(empError.message || 'No se pudo cargar la empresa.');
    }
    if (sedesError) {
      throw new Error(sedesError.message || 'No se pudieron cargar las sedes.');
    }

    setEmpresa(empresaRow as Empresa);
    setSedes((sedesRows as Sede[]) ?? []);

    const map: Record<string, string> = {};
    for (const p of (perfilesRows as Array<{ id: string; nombre_completo: string }>) ?? []) {
      map[p.id] = p.nombre_completo;
    }
    setGestoresMap(map);
  }, []);

  const loadUserWorkspace = useCallback(
    async (currentUser: User | null, preferredEmpresaId?: string) => {
      if (!supabase || !currentUser) {
        setPerfil(null);
        setEmpresa(null);
        setEmpresasDisponibles([]);
        setSedes([]);
        setGestoresMap({});
        setError(null);
        setLoading(false);
        return;
      }

      try {
        setError(null);
        const { data: perfilRow, error: perfilError } = await supabase
          .from('perfiles_usuarios')
          .select('*')
          .eq('id', currentUser.id)
          .single();

        if (perfilError || !perfilRow) {
          throw new Error(
            'Tu usuario no tiene un perfil asignado en perfiles_usuarios o no tiene permisos RLS.'
          );
        }

        const typedPerfil = perfilRow as PerfilUsuario;
        setPerfil(typedPerfil);

        let targetEmpresaId = preferredEmpresaId || typedPerfil.empresa_id;

        if (typedPerfil.rol === 'super_admin') {
          const { data: allEmpresas, error: allEmpError } = await supabase
            .from('empresas')
            .select('*')
            .order('nombre', { ascending: true });

          if (allEmpError) {
            throw new Error(allEmpError.message || 'Error cargando listado de empresas.');
          }

          const list = (allEmpresas as Empresa[]) ?? [];
          setEmpresasDisponibles(list);
          if (!targetEmpresaId && list.length > 0) {
            targetEmpresaId = list[0].id;
          }
        } else {
          setEmpresasDisponibles([]);
        }

        if (targetEmpresaId) {
          await loadEmpresaData(targetEmpresaId);
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Ocurrió un error al cargar tu espacio de trabajo.';
        setError(message);
      } finally {
        setLoading(false);
      }
    },
    [loadEmpresaData]
  );

  useEffect(() => {
    if (!supabase || !isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      setUser(data.session?.user ?? null);
      void loadUserWorkspace(data.session?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setLoading(true);
      void loadUserWorkspace(nextSession?.user ?? null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadUserWorkspace]);

  const signIn = async (email: string, password: string): Promise<{ error: string | null }> => {
    if (!supabase || !isSupabaseConfigured) {
      return {
        error:
          'No se pudo establecer conexión con el servidor de acceso en este momento. Inténtalo nuevamente en unos minutos.',
      };
    }

    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (authError) {
      return { error: 'Credenciales inválidas o usuario sin acceso.' };
    }

    return { error: null };
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setPerfil(null);
    setEmpresa(null);
    setEmpresasDisponibles([]);
    setSedes([]);
    setGestoresMap({});
  };

  const switchEmpresa = async (empresaId: string) => {
    if (perfil?.rol !== 'super_admin' || !empresaId) return;
    try {
      setSwitchingEmpresa(true);
      setError(null);
      await loadEmpresaData(empresaId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cambiar de empresa.');
    } finally {
      setSwitchingEmpresa(false);
    }
  };

  const refreshWorkspace = async () => {
    await loadUserWorkspace(user, empresa?.id);
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        perfil,
        empresa,
        empresasDisponibles,
        sedes,
        gestoresMap,
        loading,
        switchingEmpresa,
        error,
        isConfigured: isSupabaseConfigured,
        signIn,
        signOut,
        switchEmpresa,
        refreshWorkspace,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe utilizarse dentro de un AuthProvider.');
  }
  return ctx;
}
