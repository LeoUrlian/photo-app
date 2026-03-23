import { NexLogo } from '@/components/NexLogo';
import { useAuth } from '@/hooks/useAuth';
import axios from 'axios';
import { Check, Eye, EyeOff, Loader2, Mail } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(email, password);
      navigate(user.role === 'admin' ? '/admin' : '/promotor', {
        replace: true,
      });
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? ((err.response?.data as { message?: string })?.message ??
          'Email ou senha incorretos.')
        : 'Erro ao fazer login.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="screen animate-fade-in">
      <div className="absolute inset-0 bg-gradient-to-b from-nex-surface to-nex-bg pointer-events-none" />

      <div className="relative flex flex-col h-full px-8 pb-4">
        <div className="flex justify-center pt-16 pb-12">
          <NexLogo height={54} />
        </div>
        <h1 className="font-display font-bold text-4xl text-nex-text mb-10 tracking-tight text-center">
          Login
        </h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-0">
          <div className="relative">
            <label className="text-xs font-mono text-nex-text-muted uppercase tracking-widest px-4 pt-3 block">
              Email
            </label>
            <div className="relative">
              <input
                type="email"
                className="input-field pr-10"
                placeholder="promotor@nexlab.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-nex-text-muted pointer-events-none">
                <Mail size={16} strokeWidth={1.5} />
              </span>
            </div>
          </div>
          <div className="mt-px">
            <label className="text-xs font-mono text-nex-text-muted uppercase tracking-widest px-4 pt-3 block">
              Senha
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                className="input-field pr-10"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-nex-text-muted hover:text-white transition-colors"
              >
                {showPassword ? (
                  <Eye size={16} strokeWidth={1.5} />
                ) : (
                  <EyeOff size={16} strokeWidth={1.5} />
                )}
              </button>
            </div>
          </div>
          {error && (
            <p className="text-red-400 text-xs font-body mt-3 px-1 animate-fade-in">
              {error}
            </p>
          )}
          <div className="flex items-center justify-between mt-4 mb-10">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <div
                role="checkbox"
                aria-checked={remember}
                tabIndex={0}
                onClick={() => setRemember((v) => !v)}
                onKeyDown={(e) => e.key === ' ' && setRemember((v) => !v)}
                className={`w-4 h-4 border transition-colors duration-200 flex items-center justify-center cursor-pointer
                  ${remember ? 'bg-nex-accent border-nex-accent' : 'border-nex-text-muted'}`}
              >
                {remember && <Check size={10} strokeWidth={3} stroke="white" />}
              </div>
              <span className="text-sm text-nex-text-muted font-body">
                Lembrar
              </span>
            </label>
            <button
              type="button"
              className="text-sm text-nex-text-muted font-body hover:text-nex-text transition-colors"
            >
              Esqueci minha senha
            </button>
          </div>
          <div className="mt-auto mb-0">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                'Entrar'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
