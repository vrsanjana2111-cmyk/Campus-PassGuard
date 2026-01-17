import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useMutation } from '@tanstack/react-query';
import { api } from '@shared/routes';
import { useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';

type Role = 'student' | 'faculty' | 'warden';

interface AuthState {
  role: Role | null;
  gender: 'boy' | 'girl' | null;
  isAuthenticated: boolean;
  login: (role: Role, gender?: 'boy' | 'girl') => void;
  logout: () => void;
}

// Simple client-side auth state for prototype
// In real app, this would check session cookie
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      role: null,
      gender: null,
      isAuthenticated: false,
      login: (role, gender) => set({ role, gender: gender || null, isAuthenticated: true }),
      logout: () => set({ role: null, gender: null, isAuthenticated: false }),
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
    mutationFn: async ({ role, passcode, gender }: { role: Role; passcode: string; gender?: 'boy' | 'girl' }) => {
      const res = await fetch(api.auth.login.path, {
        method: api.auth.login.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, passcode }),
      });
      
      if (!res.ok) {
        if (res.status === 401) throw new Error('Invalid passcode');
        throw new Error('Login failed');
      }
      
      const data = await res.json();
      return { ...data, gender };
    },
    onSuccess: (data, variables) => {
      login(variables.role, variables.gender);
      toast({
        title: "Welcome back",
        description: `Logged in as ${variables.role}${variables.gender ? ` (${variables.gender === 'boy' ? 'Boys' : 'Girls'} Portal)` : ''}`,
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
