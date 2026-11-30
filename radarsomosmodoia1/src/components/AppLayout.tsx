import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  BarChart3,
  Building2,
  Calendar,
  ExternalLink,
  LayoutDashboard,
  Lock,
  LogOut,
  MapPin,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useWorkspaceFilters } from '../contexts/WorkspaceFiltersContext';
import type { TimeFilter } from '../types/database';
import { getRoleLabel } from '../utils/featureGating';

const TIME_OPTIONS: Array<{ value: TimeFilter; label: string }> = [
  { value: 'hoy', label: 'Hoy' },
  { value: '7d', label: '7 días' },
  { value: '30d', label: '30 días' },
  { value: 'todo', label: 'Todo' },
];

export function AppLayout() {
  const {
    perfil,
    empresa,
    empresasDisponibles,
    switchingEmpresa,
    switchEmpresa,
    signOut,
  } = useAuth();
  const {
    selectedSedeId,
    setSelectedSedeId,
    timeFilter,
    setTimeFilter,
    visibleSedes,
    lockedSedeId,
    canShowAllOption,
    capabilities,
  } = useWorkspaceFilters();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  if (!perfil || !empresa) return null;

  const isComparativaPage = location.pathname.startsWith('/app/comparativa');
  const pageTitle = isComparativaPage ? 'Comparativa entre Sedes' : 'Panel Principal';
  const pageSubtitle = isComparativaPage
    ? 'Rendimiento comparado por sede en tiempo real'
    : 'Monitoreo en tiempo real de reseñas, alertas y planes de contingencia';

  const empresaInitials = empresa.nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

  const lockedSedeName =
    visibleSedes.find((s) => s.id === lockedSedeId)?.nombre ||
    visibleSedes[0]?.nombre ||
    'Sede única';

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0B1320] text-slate-100 border-r border-white/10">
      {/* Brand header */}
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
        <a href="/" className="flex items-center gap-2 focus:outline-none">
          <img
            src="/assets/logo-radar-claro.png"
            alt="Radar de Reseñas"
            className="h-8 w-auto object-contain"
          />
        </a>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
          aria-label="Cerrar menú"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Empresa & Plan Card */}
      <div className="px-4 py-4 border-b border-white/10">
        <div className="rounded-xl bg-[#111A2D] border border-white/10 p-3.5">
          <div className="flex items-center gap-3">
            {empresa.logo_url ? (
              <img
                src={empresa.logo_url}
                alt={empresa.nombre}
                className="w-10 h-10 rounded-lg object-cover bg-white/10 border border-white/10 flex-shrink-0"
              />
            ) : (
              <div className="w-10 h-10 rounded-lg bg-[#008AFF]/20 border border-[#008AFF]/40 text-[#60B8FF] font-heading font-bold text-sm flex items-center justify-center flex-shrink-0">
                {empresaInitials || 'RR'}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white truncate">{empresa.nombre}</p>
              <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${capabilities.planBadgeClass}`}
                >
                  {capabilities.planLabel}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1.5" aria-label="Navegación del panel">
        <NavLink
          to="/app"
          end
          onClick={() => setMobileMenuOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
              isActive
                ? 'bg-[#008AFF] text-white shadow-sm shadow-[#008AFF]/30'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`
          }
        >
          <LayoutDashboard className="w-4 h-4 flex-shrink-0" />
          <span>Panel Principal</span>
        </NavLink>

        {capabilities.canAccessComparativa ? (
          <NavLink
            to="/app/comparativa"
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                isActive
                  ? 'bg-[#008AFF] text-white shadow-sm shadow-[#008AFF]/30'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`
            }
          >
            <BarChart3 className="w-4 h-4 flex-shrink-0" />
            <span>Comparativa de Sedes</span>
          </NavLink>
        ) : (
          <div
            aria-disabled="true"
            title="Disponible desde el Plan Medio"
            className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-500 bg-white/[0.02] border border-white/5 cursor-not-allowed select-none"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Lock className="w-4 h-4 flex-shrink-0 text-slate-500" />
              <span className="truncate">Comparativa de Sedes</span>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-[#008AFF]/15 text-[#60B8FF] border border-[#008AFF]/30 flex-shrink-0">
              Plan Medio
            </span>
          </div>
        )}
      </nav>

      {/* User Footer */}
      <div className="p-4 border-t border-white/10 space-y-3">
        <div className="flex items-center gap-2.5 px-1">
          <div className="w-8 h-8 rounded-full bg-white/10 text-slate-200 flex items-center justify-center text-xs font-bold flex-shrink-0">
            {perfil.nombre_completo
              .split(' ')
              .slice(0, 2)
              .map((w) => w[0]?.toUpperCase())
              .join('') || 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-white truncate">{perfil.nombre_completo}</p>
            <p className="text-[11px] text-slate-400 truncate">{getRoleLabel(perfil.rol)}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void signOut()}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-white/5 hover:bg-red-500/20 border border-white/10 hover:border-red-500/30 transition"
        >
          <LogOut className="w-3.5 h-3.5" />
          Cerrar sesión
        </button>

        <div className="pt-1 text-center text-[11px] text-slate-500">
          Desarrollado por{' '}
          <a
            href="https://somosmodoia.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-300 hover:text-[#60B8FF] font-semibold inline-flex items-center gap-0.5 transition"
          >
            Modo IA
            <ExternalLink className="w-2.5 h-2.5" />
          </a>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 flex-shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
          <div className="px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
                  aria-label="Abrir menú"
                >
                  <Menu className="w-5 h-5" />
                </button>
                <div className="min-w-0">
                  <h1 className="text-lg sm:text-xl font-bold text-slate-900 truncate">
                    {pageTitle}
                  </h1>
                  <p className="text-xs text-slate-500 truncate hidden sm:block">{pageSubtitle}</p>
                </div>
              </div>

              {/* Super Admin Global Company Switcher */}
              {perfil.rol === 'super_admin' && empresasDisponibles.length > 0 && (
                <div className="flex items-center gap-2 bg-[#0B1320] text-white px-3 py-1.5 rounded-xl border border-slate-800 shadow-sm">
                  <ShieldCheck className="w-4 h-4 text-[#60B8FF] flex-shrink-0" />
                  <label htmlFor="superAdminEmpresaSelect" className="sr-only">
                    Cambiar empresa
                  </label>
                  <select
                    id="superAdminEmpresaSelect"
                    value={empresa.id}
                    disabled={switchingEmpresa}
                    onChange={(e) => void switchEmpresa(e.target.value)}
                    className="bg-transparent text-xs sm:text-sm font-semibold text-white focus:outline-none cursor-pointer pr-1 max-w-[160px] sm:max-w-[220px]"
                  >
                    {empresasDisponibles.map((emp) => (
                      <option key={emp.id} value={emp.id} className="bg-[#0B1320] text-white">
                        {emp.nombre} ({emp.plan})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Global Filters Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              {/* Sede Selector (scoped by plan & role) */}
              <div className="flex items-center gap-2">
                {capabilities.isBasico ? (
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700">
                    <Building2 className="w-3.5 h-3.5 text-[#008AFF]" />
                    <span>{lockedSedeName}</span>
                  </div>
                ) : lockedSedeId ? (
                  <div
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700"
                    title="Tu rol está asignado exclusivamente a esta sede"
                  >
                    <Lock className="w-3.5 h-3.5 text-slate-500" />
                    <span>{lockedSedeName}</span>
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200 shadow-sm">
                    <MapPin className="w-3.5 h-3.5 text-[#008AFF] flex-shrink-0" />
                    <label htmlFor="sedeFilterSelect" className="sr-only">
                      Filtrar por sede
                    </label>
                    <select
                      id="sedeFilterSelect"
                      value={selectedSedeId}
                      onChange={(e) => setSelectedSedeId(e.target.value)}
                      className="text-xs sm:text-sm font-semibold text-slate-800 bg-transparent focus:outline-none cursor-pointer"
                    >
                      {canShowAllOption && <option value="all">Todas las sedes ({visibleSedes.length})</option>}
                      {visibleSedes.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.nombre}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Quick Time Filter */}
              <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
                <Calendar className="w-3.5 h-3.5 text-slate-500 ml-2 mr-1 hidden sm:block" />
                {TIME_OPTIONS.map((opt) => {
                  const active = timeFilter === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setTimeFilter(opt.value)}
                      className={`px-2.5 sm:px-3 py-1 rounded-lg text-xs font-semibold transition ${
                        active
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </header>

        {/* Main Workspace Body */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
