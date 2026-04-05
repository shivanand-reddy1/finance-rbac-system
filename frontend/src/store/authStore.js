import { create } from "zustand";
import { persist } from "zustand/middleware";
import api from "../api/axios";

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isLoading: false,

      setAuth: ({ user, accessToken }) => {
        set({ user, accessToken });
      },

      login: async (payload) => {
        set({ isLoading: true });
        try {
          const response = await api.post("/auth/login", payload);
          const { user, accessToken } = response.data.data;
          set({ user, accessToken, isLoading: false });
          return response.data;
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      register: async (payload) => {
        set({ isLoading: true });
        try {
          const response = await api.post("/auth/register", payload);
          set({ isLoading: false });
          return response.data;
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: () => {
        set({ user: null, accessToken: null });
      },
    }),
    {
      name: "finance-auth",
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
      }),
    },
  ),
);
