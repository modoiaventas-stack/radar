import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle, Lock, Mail } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export function LoginPage() {
  const { session, perfil, empresa, loading, isConfigured, signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!loading && session && perfil && empresa) {
    return <Navigate to="/app" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.trim() || !password) {
      setErrorMsg('Ingresa tu correo electrónico y contraseña.');
      return;
    }

    setSubmitting(true);
    const { error } = await signIn(email, password);
    setSubmitting(false);

    if (error) {
      setErrorMsg(error);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1320] text-slate-100 relative overflow-hidden flex flex-col justify-between px-4 py-8">
      {/* Fondo glow azul marca */}
      <div
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[560px] h-[560px] rounded-full opacity-25"
        style={{
          background: 'radial-gradient(circle, rgba(0, 138, 255, 0.45) 0%, rgba(11, 19, 32, 0) 70%)',
        }}
      />

      <div className="relative z-10 max-w-md w-full mx-auto">
        <a
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al sitio principal
        </a>
      </div>

      <main className="relative z-10 w-full max-w-md mx-auto my-8">
        <div className="bg-[#111A2D] border border-white/10 rounded-3xl p-7 sm:p-9 shadow-2xl">
          <div className="text-center mb-7">
            <img
              src="/assets/logo-radar-claro.png"
              alt="Radar de Reseñas"
              className="h-10 w-auto mx-auto mb-5"
            />
            <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#008AFF]/15 text-[#60B8FF] border border-[#008AFF]/30 mb-3">
              Dashboard Inteligente
            </span>
            <h1 className="text-2xl font-extrabold text-white font-heading tracking-tight">
              Inicia sesión en tu panel
            </h1>
            <p className="text-sm text-slate-400 mt-1.5">
              Consulta tus reseñas en tiempo real y coordina tu plan de contingencia por sede.
            </p>
          </div>

          {!isConfigured && (
            <div className="mb-5 rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5 text-xs text-amber-200 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-amber-300">Conexión en configuración</p>
                <p className="mt-0.5 text-amber-200/90">
                  El acceso al panel no está disponible temporalmente. Si eres administrador, verifica la configuración del despliegue.
                </p>
              </div>
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div>
              <label htmlFor="loginEmail" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Correo electrónico
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="loginEmail"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@empresa.com"
                  className="w-full rounded-xl bg-[#0B1320] border border-white/15 pl-10 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#008AFF] focus:ring-2 focus:ring-[#008AFF]/25 focus:outline-none transition"
                />
              </div>
            </div>

            <div>
              <label htmlFor="loginPassword" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="loginPassword"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl bg-[#0B1320] border border-white/15 pl-10 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#008AFF] focus:ring-2 focus:ring-[#008AFF]/25 focus:outline-none transition"
                />
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-xl bg-red-500/15 border border-red-500/35 px-3.5 py-2.5 text-xs font-medium text-red-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 rounded-xl bg-[#008AFF] hover:bg-[#006ED4] disabled:opacity-60 text-white font-heading font-bold text-sm shadow-lg shadow-[#008AFF]/25 transition flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  Ingresando...
                </>
              ) : (
                'Ingresar al Dashboard'
              )}
            </button>
          </form>
        </div>
      </main>

      <footer className="relative z-10 text-center text-xs text-slate-500">
        Radar de Reseñas · Desarrollado por{' '}
        <a
          href="https://somosmodoia.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-slate-300 hover:text-[#60B8FF] font-semibold transition"
        >
          Modo IA
        </a>
      </footer>
    </div>
  );
}
