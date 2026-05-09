import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { authApi, type AuthResponse } from '@/api/auth.api';
import { setAccessToken } from '@/api/client';
import router from '@/router';

export interface CurrentUser {
  id: string;
  username: string;
  email: string;
  avatarUrl: string | null;
  isOnline: boolean;
  lastSeenAt: string | null;
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<CurrentUser | null>(null);
  const accessToken = ref<string | null>(null);
  const loading = ref(false);

  const isAuthenticated = computed(() => !!accessToken.value && !!user.value);

  function applyAuth(res: AuthResponse) {
    accessToken.value = res.accessToken;
    user.value = res.user;
    setAccessToken(res.accessToken);
  }

  async function init() {
    try {
      const { data } = await authApi.refresh();
      applyAuth(data);
    } catch {
      // No valid refresh token — user stays logged out
    }
  }

  async function login(email: string, password: string) {
    loading.value = true;
    try {
      const { data } = await authApi.login(email, password);
      applyAuth(data);
      router.push('/chats');
    } finally {
      loading.value = false;
    }
  }

  async function register(username: string, email: string, password: string) {
    loading.value = true;
    try {
      const { data } = await authApi.register(username, email, password);
      applyAuth(data);
      router.push('/chats');
    } finally {
      loading.value = false;
    }
  }

  async function logout() {
    try {
      await authApi.logout();
    } finally {
      accessToken.value = null;
      user.value = null;
      setAccessToken(null);
      router.push('/login');
    }
  }

  return { user, accessToken, loading, isAuthenticated, init, login, register, logout };
});
