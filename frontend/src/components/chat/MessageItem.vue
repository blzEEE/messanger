<template>
  <div class="message-item" :class="{ own: isOwn }">
    <Avatar
      v-if="!isOwn"
      :username="message.sender?.username"
      :avatar-url="message.sender?.avatarUrl"
      size="sm"
    />
    <div class="message-bubble">
      <span v-if="!isOwn" class="message-sender">{{ message.sender?.username }}</span>

      <template v-if="message.type === 'text'">
        <p class="message-text">{{ message.content }}</p>
      </template>

      <template v-else-if="message.type === 'image'">
        <img :src="message.content" class="message-image" alt="image" />
      </template>

      <template v-else-if="message.type === 'audio'">
        <audio :src="message.content" controls class="message-audio" />
      </template>

      <template v-else-if="message.type === 'file'">
        <a :href="message.content" target="_blank" class="message-file">
          📎 Download file
        </a>
      </template>

      <span class="message-time">{{ formatTime(message.createdAt) }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Message } from '@/stores/chats.store';
import Avatar from '@/components/ui/Avatar.vue';

defineProps<{
  message: Message;
  isOwn: boolean;
}>();

function formatTime(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
</script>
