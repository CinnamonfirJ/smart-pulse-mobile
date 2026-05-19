import { create } from 'zustand';
import { Profile } from '../types';

interface AuthState {
  session: any | null;
  profile: Profile | null;
  setSession: (session: any) => void;
  setProfile: (profile: Profile | null) => void;
  clearSession: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  profile: null,
  setSession: (session) => set({ session }),
  setProfile: (profile) => set({ profile }),
  clearSession: () => set({ session: null, profile: null }),
}));
