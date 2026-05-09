<template>
  <div class="auth-page">
    <div class="auth-card">
      <h1 class="auth-title">{{ isLogin ? 'Sign In' : 'Create Account' }}</h1>

      <form @submit.prevent="submit" class="auth-form">
        <div v-if="!isLogin" class="form-group">
          <label>Username</label>
          <input v-model="form.username" type="text" placeholder="johndoe" required minlength="3" />
        </div>

        <div class="form-group">
          <label>Email</label>
          <input v-model="form.email" type="email" placeholder="you@example.com" required />
        </div>

        <div class="form-group">
          <label>Password</label>
          <input v-model="form.password" type="password" placeholder="••••••••" required minlength="6" />
        </div>

        <p v-if="error" class="auth-error">{{ error }}</p>

        <button type="submit" class="btn-primary" :disabled="authStore.loading">
          {{ authStore.loading ? 'Loading...' : (isLogin ? 'Sign In' : 'Register') }}
        </button>
      </form>

      <p class="auth-switch">
        {{ isLogin ? "Don't have an account?" : 'Already have an account?' }}
        <RouterLink :to="isLogin ? '/register' : '/login'">
          {{ isLogin ? 'Register' : 'Sign In' }}
        </RouterLink>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';

const route = useRoute();
const authStore = useAuthStore();

const isLogin = computed(() => route.name === 'login');
const error = ref('');

const form = ref({ username: '', email: '', password: '' });

async function submit() {
  error.value = '';
  try {
    if (isLogin.value) {
      await authStore.login(form.value.email, form.value.password);
    } else {
      await authStore.register(form.value.username, form.value.email, form.value.password);
    }
  } catch (e: any) {
    error.value = e.response?.data?.message || 'Something went wrong';
  }
}
</script>
