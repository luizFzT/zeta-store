import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Database, HardDrive, Lock, ShieldCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';

export function AdminLoginPage() {
  const { adapter, adapterMode, settings } = useStore();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await adapter.signInAdmin(email, password);
      showToast('Sessão administrativa iniciada!', 'success');
      navigate('/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao autenticar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 py-12 dark:bg-zinc-950">
      <div className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900 sm:p-8">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-brand dark:text-zinc-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Voltar para {settings.storeName}
        </Link>

        <div className="mt-5 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand text-brand-fg shadow-sm">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-xl font-extrabold text-zinc-900 dark:text-zinc-50">
              Painel Administrativo
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {settings.storeName} • Zeta Store v2
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-zinc-200 bg-zinc-50 p-3.5 text-xs dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center gap-2 font-semibold text-zinc-800 dark:text-zinc-200">
            {adapterMode === 'supabase' ? (
              <>
                <Database className="h-4 w-4 text-emerald-500" />
                <span>Autenticação Supabase Auth</span>
              </>
            ) : (
              <>
                <HardDrive className="h-4 w-4 text-brand" />
                <span>Modo Demo Local (sem banco externo)</span>
              </>
            )}
          </div>
          <p className="mt-1 text-zinc-500 dark:text-zinc-400">
            {adapterMode === 'supabase'
              ? 'Entre com o e-mail e senha cadastrados no Authentication do seu projeto Supabase.'
              : 'Todas as alterações de produtos, pedidos e tema serão salvas localmente no navegador.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {adapterMode === 'supabase' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                  E-mail
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@sualoja.com"
                  className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-brand focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                  Senha
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm focus:border-brand focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>
            </>
          )}

          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-400">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-bold text-brand-fg shadow-sm transition hover:bg-brand-hover disabled:opacity-60"
          >
            <ShieldCheck className="h-4 w-4" />
            {loading
              ? 'Entrando...'
              : adapterMode === 'supabase'
              ? 'Entrar com Supabase'
              : 'Entrar no Painel Demo'}
          </button>
        </form>
      </div>
    </div>
  );
}
