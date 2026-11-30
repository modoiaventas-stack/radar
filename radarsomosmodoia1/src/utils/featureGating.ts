import type { Empresa, PerfilUsuario, PlanTipo, RolUsuario, Sede } from '../types/database';

export interface PlanCapabilities {
  plan: PlanTipo;
  planLabel: string;
  planBadgeClass: string;
  isBasico: boolean;
  canSelectMultipleSedes: boolean;
  canAccessComparativa: boolean;
  canManageComplaints: boolean;
  canUseWhatsAppAction: boolean;
  canEditNotes: boolean;
  canExportCsv: boolean;
}

export function getPlanCapabilities(plan: PlanTipo): PlanCapabilities {
  const isBasico = plan === 'basico';

  const planMeta: Record<PlanTipo, { label: string; badgeClass: string }> = {
    basico: {
      label: 'Plan Básico',
      badgeClass: 'bg-slate-700/80 text-slate-200 border border-slate-600',
    },
    medio: {
      label: 'Plan Medio',
      badgeClass: 'bg-[#008AFF]/20 text-[#60B8FF] border border-[#008AFF]/40',
    },
    enterprise: {
      label: 'Plan Enterprise',
      badgeClass: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40',
    },
  };

  const meta = planMeta[plan];

  return {
    plan,
    planLabel: meta.label,
    planBadgeClass: meta.badgeClass,
    isBasico,
    canSelectMultipleSedes: !isBasico,
    canAccessComparativa: !isBasico,
    canManageComplaints: !isBasico,
    canUseWhatsAppAction: !isBasico,
    canEditNotes: !isBasico,
    canExportCsv: true,
  };
}

export function getRoleLabel(rol: RolUsuario): string {
  switch (rol) {
    case 'super_admin':
      return 'Super Admin';
    case 'dueno':
      return 'Dueño / Dirección';
    case 'gerente_sede':
      return 'Gerente de Sede';
  }
}

/**
 * Determina qué sedes puede ver un usuario y si el filtro de sede debe estar bloqueado.
 */
export function resolveScopedSedes(
  perfil: PerfilUsuario,
  empresa: Empresa,
  allSedes: Sede[]
): {
  visibleSedes: Sede[];
  lockedSedeId: string | null;
  canShowAllOption: boolean;
} {
  if (perfil.rol === 'gerente_sede' && perfil.sede_asignada_id) {
    const assigned = allSedes.filter((s) => s.id === perfil.sede_asignada_id);
    return {
      visibleSedes: assigned,
      lockedSedeId: perfil.sede_asignada_id,
      canShowAllOption: false,
    };
  }

  if (empresa.plan === 'basico') {
    const singleSede = allSedes.slice(0, 1);
    return {
      visibleSedes: singleSede,
      lockedSedeId: singleSede[0]?.id ?? null,
      canShowAllOption: false,
    };
  }

  return {
    visibleSedes: allSedes,
    lockedSedeId: null,
    canShowAllOption: true,
  };
}
