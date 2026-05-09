<template>
  <div class="avatar" :class="`avatar--${size}`">
    <img v-if="avatarUrl" :src="avatarUrl" :alt="username" class="avatar-img" />
    <div v-else class="avatar-initials">{{ initials }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  username?: string;
  avatarUrl?: string | null;
  size?: 'sm' | 'md' | 'lg';
}>();

const initials = computed(() => {
  if (!props.username) return '?';
  return props.username.slice(0, 2).toUpperCase();
});
</script>
