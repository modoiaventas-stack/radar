import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import type { Sede, TimeFilter } from '../types/database';
import { getPlanCapabilities, resolveScopedSedes, type PlanCapabilities } from '../utils/featureGating';

interface WorkspaceFiltersContextValue {
  selectedSedeId: string;
  setSelectedSedeId: (sedeId: string) => void;
  timeFilter: TimeFilter;
  setTimeFilter: (filter: TimeFilter) => void;
  visibleSedes: Sede[];
  lockedSedeId: string | null;
  canShowAllOption: boolean;
  capabilities: PlanCapabilities;
}

const WorkspaceFiltersContext = createContext<WorkspaceFiltersContextValue | undefined>(undefined);

export function WorkspaceFiltersProvider({ children }: { children: React.ReactNode }) {
  const { perfil, empresa, sedes } = useAuth();
  const [selectedSedeId, setSelectedSedeId] = useState<string>('all');
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('30d');

  const scoped = useMemo(() => {
    if (!perfil || !empresa) {
      return { visibleSedes: sedes, lockedSedeId: null, canShowAllOption: false };
    }
    return resolveScopedSedes(perfil, empresa, sedes);
  }, [perfil, empresa, sedes]);

  const capabilities = useMemo(
    () => getPlanCapabilities(empresa?.plan ?? 'basico'),
    [empresa?.plan]
  );

  useEffect(() => {
    if (scoped.lockedSedeId) {
      setSelectedSedeId(scoped.lockedSedeId);
    } else if (scoped.canShowAllOption) {
      setSelectedSedeId((prev) => {
        if (prev === 'all') return 'all';
        const exists = scoped.visibleSedes.some((s) => s.id === prev);
        return exists ? prev : 'all';
      });
    }
  }, [scoped.lockedSedeId, scoped.canShowAllOption, scoped.visibleSedes]);

  const handleSetSedeId = (nextId: string) => {
    if (scoped.lockedSedeId) return;
    setSelectedSedeId(nextId);
  };

  return (
    <WorkspaceFiltersContext.Provider
      value={{
        selectedSedeId,
        setSelectedSedeId: handleSetSedeId,
        timeFilter,
        setTimeFilter,
        visibleSedes: scoped.visibleSedes,
        lockedSedeId: scoped.lockedSedeId,
        canShowAllOption: scoped.canShowAllOption,
        capabilities,
      }}
    >
      {children}
    </WorkspaceFiltersContext.Provider>
  );
}

export function useWorkspaceFilters(): WorkspaceFiltersContextValue {
  const ctx = useContext(WorkspaceFiltersContext);
  if (!ctx) {
    throw new Error('useWorkspaceFilters debe usarse dentro de WorkspaceFiltersProvider.');
  }
  return ctx;
}
