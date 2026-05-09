<template>
  <span class="online-badge" :class="{ online: isOnline, offline: !isOnline }" />
</template>

<script setup lang="ts">
defineProps<{
  isOnline: boolean;
}>();
</script>
