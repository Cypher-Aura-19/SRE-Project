'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: number;
  username: string;
  name: string;
  position: 'Admin' | 'Cashier';
}

export function useAuth(requiredRole?: 'Admin' | 'Cashier') {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (!storedToken || !storedUser) {
      router.push('/');
      return;
    }

    const parsedUser = JSON.parse(storedUser) as User;

    if (requiredRole && parsedUser.position !== requiredRole) {
      // Allow Admin to access Cashier pages
      if (!(requiredRole === 'Cashier' && parsedUser.position === 'Admin')) {
        router.push('/');
        return;
      }
    }

    setToken(storedToken);
    setUser(parsedUser);
    setLoading(false);
  }, [router, requiredRole]);

  const logout = async () => {
    if (token) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
    }
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
  };

  const authFetch = async (url: string, options: RequestInit = {}) => {
    return fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
  };

  return { user, token, loading, logout, authFetch };
}
