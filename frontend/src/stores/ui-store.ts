'use client';

import { create } from 'zustand';

export type AuthModalMode = 'login' | 'register' | null;

interface UiState {
  sidebarOpen: boolean;
  mobileNavOpen: boolean;
  authModal: AuthModalMode;
  setSidebarOpen: (open: boolean) => void;
  setMobileNavOpen: (open: boolean) => void;
  openAuthModal: (mode: Exclude<AuthModalMode, null>) => void;
  closeAuthModal: () => void;
  closeAllMenus: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  sidebarOpen: false,
  mobileNavOpen: false,
  authModal: null,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setMobileNavOpen: (open) => set({ mobileNavOpen: open }),
  openAuthModal: (mode) => set({ authModal: mode, mobileNavOpen: false }),
  closeAuthModal: () => set({ authModal: null }),
  closeAllMenus: () => set({ sidebarOpen: false, mobileNavOpen: false, authModal: null }),
}));
