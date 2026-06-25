import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function getSupabaseServerClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      get(name: string) {
        return cookieStore.get(name)?.value;
      },
      set(name: string, value: string, options: any) {
        try {
          cookieStore.set({ name, value, ...options });
        } catch (error) {
          // Safe to ignore if called from a read-only context
        }
      },
      remove(name: string, options: any) {
        try {
          cookieStore.set({ name, value: '', ...options });
        } catch (error) {
          // Safe to ignore if called from a read-only context
        }
      },
    },
  });
}

export async function isUserAuthenticated(): Promise<boolean> {
  // If we are in local fallback mode, bypass auth check
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !supabaseServiceKey) {
    return true; // Bypass authentication in fallback mode
  }

  try {
    const supabase = await getSupabaseServerClient();
    if (!supabase) return false;

    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) {
      return false;
    }
    return true;
  } catch (err) {
    console.error('Authentication check error:', err);
    return false;
  }
}
