'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from '@/i18n/routing';
import { Lock, Mail, ArrowLeft } from 'lucide-react';

export default function LoginPage() {
  const t = useTranslations('Navigation');
  const tAdmin = useTranslations('Admin');
  
  const [mode, setMode] = useState<'login' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      setError(signInError.message);
      setLoading(false);
      return;
    }

    router.push('/admin');
    router.refresh();
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMsg(null);

    const supabase = createClient();
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });

    if (resetError) {
      setError(resetError.message);
      setLoading(false);
      return;
    }

    setSuccessMsg('Email de réinitialisation envoyé ! Veuillez vérifier votre boîte de réception.');
    setLoading(false);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-muted/20">
      <div className="max-w-md w-full space-y-8 bg-white p-8 md:p-10 rounded-3xl shadow-sm border border-border">
        
        {mode === 'login' ? (
          <>
            <div>
              <h2 className="text-center text-3xl font-extrabold text-foreground tracking-tight">
                {tAdmin('login_title')}
              </h2>
              <p className="mt-2 text-center text-sm text-muted-foreground">
                {tAdmin('login_desc')}
              </p>
            </div>
            
            <form className="mt-8 space-y-6" onSubmit={handleLogin}>
              {error && (
                <div className="bg-primary-red/10 border border-primary-red/20 text-primary-red px-4 py-3 rounded-xl text-sm font-semibold">
                  {error}
                </div>
              )}
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-bold text-foreground">{tAdmin('email')}</label>
                  <div className="relative mt-1">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground">
                      <Mail size={18} />
                    </div>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-border focus:ring-4 focus:ring-primary-green/10 focus:border-primary-green outline-none font-medium"
                      placeholder="admin@speedmarket.com"
                    />
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-bold text-foreground">{tAdmin('password')}</label>
                    <button 
                      type="button"
                      onClick={() => { setMode('forgot'); setError(null); setSuccessMsg(null); }}
                      className="text-xs font-bold text-primary-green hover:underline"
                    >
                      Mot de passe oublié ?
                    </button>
                  </div>
                  <div className="relative mt-1">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground">
                      <Lock size={18} />
                    </div>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-border focus:ring-4 focus:ring-primary-green/10 focus:border-primary-green outline-none font-medium"
                      placeholder="••••••••"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3 px-4 rounded-xl shadow-lg text-sm font-bold text-white bg-primary-red hover:bg-primary-red/90 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 shadow-primary-red/20"
              >
                {loading ? tAdmin('logging_in') : tAdmin('login_btn')}
              </button>
            </form>
          </>
        ) : (
          <>
            <div>
              <button 
                onClick={() => { setMode('login'); setError(null); setSuccessMsg(null); }}
                className="flex items-center gap-1 text-xs font-bold text-muted-foreground hover:text-foreground mb-4"
              >
                <ArrowLeft size={16} />
                Retour
              </button>
              <h2 className="text-3xl font-extrabold text-foreground tracking-tight">
                Réinitialisation
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Saisissez votre adresse email pour recevoir un lien de réinitialisation.
              </p>
            </div>
            
            <form className="mt-8 space-y-6" onSubmit={handleForgotPassword}>
              {error && (
                <div className="bg-primary-red/10 border border-primary-red/20 text-primary-red px-4 py-3 rounded-xl text-sm font-semibold">
                  {error}
                </div>
              )}
              {successMsg && (
                <div className="bg-emerald-50 border border-emerald-200 text-primary-green px-4 py-3 rounded-xl text-sm font-semibold">
                  {successMsg}
                </div>
              )}
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-bold text-foreground">{tAdmin('email')}</label>
                  <div className="relative mt-1">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground">
                      <Mail size={18} />
                    </div>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-border focus:ring-4 focus:ring-primary-green/10 focus:border-primary-green outline-none font-medium"
                      placeholder="admin@speedmarket.com"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3 px-4 rounded-xl shadow-lg text-sm font-bold text-white bg-primary-green hover:bg-primary-green/90 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 shadow-primary-green/20"
              >
                {loading ? 'Envoi...' : 'Envoyer le lien'}
              </button>
            </form>
          </>
        )}

      </div>
    </div>
  );
}
