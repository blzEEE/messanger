import { defineStore } from 'pinia';
import { ref } from 'vue';

export const usePresenceStore = defineStore('presence', () => {
  const onlineUsers = ref<Set<string>>(new Set());

  function setOnline(userId: string) {
    onlineUsers.value.add(userId);
  }

  function setOffline(userId: string) {
    onlineUsers.value.delete(userId);
  }

  function isOnline(userId: string): boolean {
    return onlineUsers.value.has(userId);
  }

  return { onlineUsers, setOnline, setOffline, isOnline };
});
