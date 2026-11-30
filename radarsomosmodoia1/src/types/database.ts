export type PlanTipo = 'basico' | 'medio' | 'enterprise';
export type RolUsuario = 'super_admin' | 'dueno' | 'gerente_sede';
export type EstadoResena = 'pendiente' | 'en_gestion' | 'resuelto' | 'no_aplica';
export type TimeFilter = 'hoy' | '7d' | '30d' | 'todo';
export type InboxTab = 'por_atender' | 'resueltas' | 'historial';

export interface Empresa {
  id: string;
  nombre: string;
  logo_url: string | null;
  plan: PlanTipo;
  max_sedes: number;
  estado_suscripcion: string;
}

export interface Sede {
  id: string;
  empresa_id: string;
  nombre: string;
  tally_form_id: string | null;
  google_review_url: string | null;
  activa: boolean;
}

export interface PerfilUsuario {
  id: string;
  empresa_id: string;
  nombre_completo: string;
  rol: RolUsuario;
  sede_asignada_id: string | null;
}

export interface Resena {
  id: string;
  sede_id: string;
  calificacion: number;
  comentario: string | null;
  nombre_cliente: string | null;
  telefono_cliente: string | null;
  categoria_ia: string | null;
  fue_a_google: boolean;
  estado: EstadoResena;
  notas_internas: string | null;
  gestionado_por: string | null;
  fecha_resolucion: string | null;
  created_at: string;
}

export interface ResenaView extends Resena {
  sede_nombre: string;
  gestor_nombre: string | null;
}

export interface SedeComparativaMetric {
  sedeId: string;
  sedeNombre: string;
  calificacionPromedio: number;
  totalResenas: number;
  tasaRedireccionGoogle: number;
  quejasPendientes: number;
  quejasTotales: number;
}
