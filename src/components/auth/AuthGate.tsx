import { usePathname, useRouter } from 'expo-router';
import { useEffect } from 'react';

import { useAuthStore } from '../../store/auth.store';

const PUBLIC_AUTH_PATHS = new Set(['/login', '/login-email', '/create-account', '/otp']);

function isPublicAuthPath(pathname: string): boolean {
  return PUBLIC_AUTH_PATHS.has(pathname);
}

function isRootPath(pathname: string): boolean {
  return pathname === '/' || pathname === '/index';
}

/**
 * Keeps navigation aligned with Supabase session: authed users leave auth screens;
 * guests cannot open protected routes (tabs, request, vehicle stacks, etc.).
 */
export function AuthGate() {
  const pathname = usePathname();
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    const path = pathname || '/';

    if (isAuthenticated) {
      if (isPublicAuthPath(path)) {
        router.replace('/(tabs)/home');
      }
      return;
    }

    if (isPublicAuthPath(path) || isRootPath(path)) {
      return;
    }

    router.replace('/login');
  }, [isAuthenticated, pathname, router]);

  return null;
}
