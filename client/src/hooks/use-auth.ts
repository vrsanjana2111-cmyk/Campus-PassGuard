import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useMutation } from '@tanstack/react-query';
import { api } from '@shared/routes';
import { useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';

type Role = 'student' | 'faculty' | 'warden';

interface AuthState {
  role: Role | null;
  isAuthenticated: boolean;
  login: (role: Role) => void;
  logout: () => void;
}

// Simple client-side auth state for prototype
// In real app, this would check session cookie
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      role: null,
      isAuthenticated: false,
      login: (role) => set({ role, isAuthenticated: true }),
      logout: () => set({ role: null, isAuthenticated: false }),
    }),
    {
      name: 'vtu-permission-auth',
    }
  )
);

export function useLogin() {
  const { login } = useAuthStore();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ role, passcode }: { role: Role; passcode: string }) => {
      const res = await fetch(api.auth.login.path, {
        method: api.auth.login.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, passcode }),
      });
      
      if (!res.ok) {
        if (res.status === 401) throw new Error('Invalid passcode');
        throw new Error('Login failed');
      }
      
      return await res.json();
    },
    onSuccess: (data, variables) => {
      login(variables.role);
      toast({
        title: "Welcome back",
        description: `Logged in as ${variables.role}`,
      });
      
      // Redirect based on role
      if (variables.role === 'student') setLocation('/student/dashboard');
      else if (variables.role === 'faculty') setLocation('/faculty/dashboard');
      else if (variables.role === 'warden') setLocation('/warden/dashboard');
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Access Denied",
        description: error.message,
      });
    }
  });
}
