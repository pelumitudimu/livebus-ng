import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import type { UserRole } from './types';
import { isSupabaseConfigured } from './supabase';

export interface ServerAuthContext {
  isAuthenticated: boolean;
  userId: string | null;
  email: string | null;
  role: UserRole;
  isAdmin: boolean;
  isOperator: boolean;
  isDemoMode: boolean;
}

export function isProductionEnvironment(): boolean {
  return process.env.NODE_ENV === 'production';
}

/**
 * Server-side authentication & RBAC context.
 * Uses @supabase/ssr when Supabase is configured.
 * Never trusts client-supplied role headers.
 */
export async function getServerAuthContext(): Promise<ServerAuthContext> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!isSupabaseConfigured() || !supabaseUrl || !supabaseAnonKey) {
    return {
      isAuthenticated: false,
      userId: null,
      email: null,
      role: 'commuter',
      isAdmin: false,
      isOperator: false,
      isDemoMode: !isProductionEnvironment(),
    };
  }

  try {
    const cookieStore = await cookies();
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll() {
          // Server Components cannot mutate cookies; middleware handles refresh
        },
      },
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        isAuthenticated: false,
        userId: null,
        email: null,
        role: 'commuter',
        isAdmin: false,
        isOperator: false,
        isDemoMode: false,
      };
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role, is_active')
      .eq('id', user.id)
      .single();

    const active = profile?.is_active !== false;
    const role: UserRole = active && profile?.role ? (profile.role as UserRole) : 'commuter';

    return {
      isAuthenticated: true,
      userId: user.id,
      email: user.email ?? null,
      role,
      isAdmin: role === 'admin',
      isOperator: role === 'operator_admin' || role === 'operator_member' || role === 'admin',
      isDemoMode: false,
    };
  } catch {
    return {
      isAuthenticated: false,
      userId: null,
      email: null,
      role: 'commuter',
      isAdmin: false,
      isOperator: false,
      isDemoMode: false,
    };
  }
}
