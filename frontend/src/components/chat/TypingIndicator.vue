<template>
  <div class="typing-indicator">
    <span class="typing-dots">
      <span></span><span></span><span></span>
    </span>
    <span class="typing-text">{{ label }} typing...</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  usernames: string[];
}>();

const label = computed(() => {
  if (props.usernames.length === 1) return props.usernames[0];
  if (props.usernames.length === 2) return `${props.usernames[0]} and ${props.usernames[1]}`;
  return 'Several people';
});
</script>
