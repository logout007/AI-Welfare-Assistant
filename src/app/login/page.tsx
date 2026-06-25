'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';
import { Terminal, ShieldAlert, ArrowRight, Database } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorText, setErrorText] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Check if already logged in
  useEffect(() => {
    if (isSupabaseConfigured) {
      supabase!.auth.getSession().then(({ data: { session } }) => {
        if (session) {
          router.push('/dashboard');
        }
      });
    }
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText(null);
    setIsLoading(true);

    if (!isSupabaseConfigured) {
      // In local fallback mode, allow login with any credentials
      console.log('Bypassing auth in fallback mode');
      // Set a dummy cookie or local storage to simulate login if necessary, 
      // but the API route will already bypass check since env key is missing.
      localStorage.setItem('welfare_staff_mock_auth', 'true');
      router.push('/dashboard');
      return;
    }

    try {
      const { data, error } = await supabase!.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw new Error(error.message);
      }

      if (data.session) {
        router.push('/dashboard');
      }
    } catch (err: any) {
      setErrorText(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBypass = () => {
    localStorage.setItem('welfare_staff_mock_auth', 'true');
    router.push('/dashboard');
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-4 relative z-10">
      <div className="terminal-card pink max-w-md w-full">
        <div className="scanline" />
        
        {/* Header */}
        <div className="flex items-center space-x-2.5 mb-6">
          <Terminal className="text-neon-pink w-6 h-6 animate-pulse" />
          <h2 className="text-xl font-bold glow-pink text-neon-pink">STAFF_AUTH_NODE</h2>
        </div>

        {/* Fallback Mode Notification */}
        {!isSupabaseConfigured && (
          <div className="bg-cyan-950/20 border border-neon-cyan p-3 mb-6 rounded text-xs">
            <div className="flex items-center space-x-2 text-neon-cyan mb-1 font-bold">
              <Database className="w-4 h-4" />
              <span>DEMO FALLBACK MODE ACTIVE</span>
            </div>
            <p className="text-text-muted">
              Supabase credentials are not configured. Authenticate using any credentials or click the bypass button below.
            </p>
          </div>
        )}

        {errorText && (
          <div className="bg-red-950/30 border border-neon-pink p-3 mb-6 rounded text-xs text-neon-pink flex items-center space-x-2">
            <ShieldAlert className="w-5 h-5 flex-shrink-0" />
            <span>{errorText}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-neon-cyan uppercase mb-1 font-heading">Staff Email</label>
            <input
              type="email"
              placeholder="e.g. adviser@university.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="cyber-input focus:border-neon-pink"
              required={isSupabaseConfigured}
            />
          </div>
          
          <div>
            <label className="block text-xs font-bold text-neon-cyan uppercase mb-1 font-heading">Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="cyber-input focus:border-neon-pink"
              required={isSupabaseConfigured}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="cyber-button pink w-full mt-4 flex items-center justify-center space-x-2"
          >
            <span>{isLoading ? 'DECRYPTING...' : '[ AUTHENTICATE SECURE ]'}</span>
            {!isLoading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        {!isSupabaseConfigured && (
          <div className="mt-4 pt-4 border-t border-text-muted/30">
            <button
              onClick={handleBypass}
              className="cyber-button w-full flex items-center justify-center space-x-2"
            >
              <span>[ BYPASS / ENTER DASHBOARD ]</span>
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
