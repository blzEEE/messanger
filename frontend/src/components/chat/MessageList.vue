<template>
  <div class="message-list" ref="listEl">
    <div v-if="hasMore" class="load-more">
      <button class="btn-ghost" @click="emit('load-more')" :disabled="loading">
        {{ loading ? 'Loading...' : 'Load earlier messages' }}
      </button>
    </div>

    <MessageItem
      v-for="msg in messages"
      :key="msg.id"
      :message="msg"
      :is-own="msg.senderId === currentUserId"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue';
import type { Message } from '@/stores/chats.store';
import MessageItem from './MessageItem.vue';

const props = defineProps<{
  messages: Message[];
  currentUserId?: string;
  loading: boolean;
  hasMore: boolean;
}>();

const emit = defineEmits<{
  (e: 'load-more'): void;
}>();

const listEl = ref<HTMLElement | null>(null);

watch(
  () => props.messages.length,
  async () => {
    await nextTick();
    if (listEl.value) {
      listEl.value.scrollTop = listEl.value.scrollHeight;
    }
  },
);
</script>
