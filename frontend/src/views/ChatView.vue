<template>
  <div class="chat-view">
    <div class="chat-header" v-if="chatsStore.activeChat">
      <Avatar
        :username="chatName"
        :avatar-url="chatsStore.activeChat.avatarUrl"
        size="md"
      />
      <div class="chat-header-info">
        <h3>{{ chatName }}</h3>
        <span class="online-text" v-if="isDirectChat && isDirect">
          {{ otherMemberOnline ? 'Online' : 'Offline' }}
        </span>
      </div>
      <button
        class="icon-btn call-btn"
        @click="initiateCall('audio')"
        title="Audio call"
      >📞</button>
      <button
        class="icon-btn call-btn"
        @click="initiateCall('video')"
        title="Video call"
      >📹</button>
    </div>

    <MessageList
      :messages="chatsStore.messages"
      :current-user-id="authStore.user?.id"
      :loading="chatsStore.messagesLoading"
      :has-more="chatsStore.hasMoreMessages"
      @load-more="chatsStore.loadMoreMessages()"
    />

    <TypingIndicator
      v-if="typingUsernames.length"
      :usernames="typingUsernames"
    />

    <MessageInput
      :chat-id="chatId"
      @send="sendMessage"
      @typing-start="onTypingStart"
      @typing-stop="onTypingStop"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import { useChatsStore } from '@/stores/chats.store';
import { usePresenceStore } from '@/stores/presence.store';
import { useSocket } from '@/composables/useSocket';
import MessageList from '@/components/chat/MessageList.vue';
import MessageInput from '@/components/chat/MessageInput.vue';
import TypingIndicator from '@/components/chat/TypingIndicator.vue';
import Avatar from '@/components/ui/Avatar.vue';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const chatsStore = useChatsStore();
const presenceStore = usePresenceStore();
const { emit } = useSocket();

const chatId = computed(() => route.params.id as string);

const isDirectChat = computed(() => chatsStore.activeChat?.type === 'direct');
const isDirect = computed(() => chatsStore.activeChat?.type === 'direct');

const otherMember = computed(() => {
  if (!chatsStore.activeChat) return null;
  return chatsStore.activeChat.members?.find((m) => m.userId !== authStore.user?.id) ?? null;
});

const chatName = computed(() => {
  if (!chatsStore.activeChat) return '';
  if (chatsStore.activeChat.type === 'direct') {
    return otherMember.value?.user?.username ?? 'Unknown';
  }
  return chatsStore.activeChat.name ?? 'Group';
});

const otherMemberOnline = computed(() =>
  otherMember.value ? presenceStore.isOnline(otherMember.value.userId) : false,
);

const typingUsernames = computed(() => {
  const ids = chatsStore.typingUsers[chatId.value] ?? [];
  return ids
    .filter((id) => id !== authStore.user?.id)
    .map((id) => {
      const member = chatsStore.activeChat?.members?.find((m) => m.userId === id);
      return member?.user?.username ?? 'Someone';
    });
});

onMounted(async () => {
  await chatsStore.openChat(chatId.value);
  emit('chat:join', { chatId: chatId.value });
});

watch(chatId, async (id) => {
  if (id) {
    await chatsStore.openChat(id);
    emit('chat:join', { chatId: id });
  }
});

function sendMessage(content: string, type = 'text', replyToId?: string) {
  emit('message:send', { chatId: chatId.value, content, type, replyToId });
}

let typingTimeout: ReturnType<typeof setTimeout>;

function onTypingStart() {
  emit('typing:start', { chatId: chatId.value });
  clearTimeout(typingTimeout);
  typingTimeout = setTimeout(() => {
    emit('typing:stop', { chatId: chatId.value });
  }, 3000);
}

function onTypingStop() {
  clearTimeout(typingTimeout);
  emit('typing:stop', { chatId: chatId.value });
}

function initiateCall(type: 'audio' | 'video') {
  if (!otherMember.value) return;
  emit('call:initiate', { targetUserId: otherMember.value.userId, callType: type });
  router.push(`/calls/outgoing`);
}
</script>
