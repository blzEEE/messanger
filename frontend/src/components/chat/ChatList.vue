<template>
  <ul class="chat-list">
    <li
      v-for="chat in chats"
      :key="chat.id"
      class="chat-list-item"
      :class="{ active: chat.id === activeChatId }"
      @click="router.push(`/chats/${chat.id}`)"
    >
      <Avatar :username="getChatName(chat)" :avatar-url="chat.avatarUrl" size="md" />
      <div class="chat-item-info">
        <span class="chat-item-name">{{ getChatName(chat) }}</span>
      </div>
      <OnlineBadge v-if="chat.type === 'direct'" :is-online="getOtherMemberOnline(chat)" />
    </li>
    <li v-if="!chats.length" class="chat-list-empty">No chats yet</li>
  </ul>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import { usePresenceStore } from '@/stores/presence.store';
import type { Chat } from '@/stores/chats.store';
import Avatar from '@/components/ui/Avatar.vue';
import OnlineBadge from '@/components/ui/OnlineBadge.vue';

defineProps<{
  chats: Chat[];
  activeChatId?: string;
}>();

const router = useRouter();
const authStore = useAuthStore();
const presenceStore = usePresenceStore();

function getChatName(chat: Chat): string {
  if (chat.type === 'direct') {
    const other = chat.members?.find((m) => m.userId !== authStore.user?.id);
    return other?.user?.username ?? 'Unknown';
  }
  return chat.name ?? 'Group';
}

function getOtherMemberOnline(chat: Chat): boolean {
  const other = chat.members?.find((m) => m.userId !== authStore.user?.id);
  return other ? presenceStore.isOnline(other.userId) : false;
}
</script>
