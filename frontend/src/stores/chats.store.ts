import { defineStore } from 'pinia';
import { ref } from 'vue';
import { chatsApi } from '@/api/chats.api';

export interface ChatMemberUser {
  id: string;
  username: string;
  avatarUrl: string | null;
  isOnline: boolean;
}

export interface ChatMember {
  userId: string;
  chatId: string;
  role: 'owner' | 'admin' | 'member';
  user: ChatMemberUser;
}

export interface Chat {
  id: string;
  type: 'direct' | 'group';
  name: string | null;
  avatarUrl: string | null;
  members: ChatMember[];
  createdAt: string;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  type: 'text' | 'image' | 'audio' | 'video' | 'file';
  content: string;
  replyToId: string | null;
  createdAt: string;
  sender: ChatMemberUser;
}

export const useChatsStore = defineStore('chats', () => {
  const chats = ref<Chat[]>([]);
  const activeChat = ref<Chat | null>(null);
  const messages = ref<Message[]>([]);
  const messagesLoading = ref(false);
  const hasMoreMessages = ref(true);
  const typingUsers = ref<Record<string, string[]>>({}); // chatId -> userId[]

  async function loadChats() {
    const { data } = await chatsApi.getChats();
    chats.value = Array.isArray(data) ? data : (data as any).data ?? [];
  }

  async function openChat(chatId: string) {
    const { data } = await chatsApi.getChat(chatId);
    activeChat.value = Array.isArray(data) ? data[0] : (data as any).data ?? data;
    messages.value = [];
    hasMoreMessages.value = true;
    await loadMessages(chatId);
  }

  async function loadMessages(chatId: string, cursor?: string) {
    if (messagesLoading.value) return;
    messagesLoading.value = true;
    try {
      const { data } = await chatsApi.getMessages(chatId, cursor);
      const msgs: Message[] = Array.isArray(data) ? data : (data as any).data ?? [];
      if (cursor) {
        messages.value = [...msgs.reverse(), ...messages.value];
      } else {
        messages.value = msgs.reverse();
      }
      if (msgs.length < 50) hasMoreMessages.value = false;
    } finally {
      messagesLoading.value = false;
    }
  }

  async function loadMoreMessages() {
    if (!activeChat.value || !hasMoreMessages.value || messages.value.length === 0) return;
    const cursor = messages.value[0].createdAt;
    await loadMessages(activeChat.value.id, cursor);
  }

  function addMessage(message: Message) {
    messages.value.push(message);
  }

  function setTyping(chatId: string, userId: string, isTyping: boolean) {
    if (!typingUsers.value[chatId]) typingUsers.value[chatId] = [];
    if (isTyping) {
      if (!typingUsers.value[chatId].includes(userId)) {
        typingUsers.value[chatId].push(userId);
      }
    } else {
      typingUsers.value[chatId] = typingUsers.value[chatId].filter((id) => id !== userId);
    }
  }

  async function createDirectChat(targetUserId: string) {
    const { data } = await chatsApi.createDirectChat(targetUserId);
    const chat: Chat = (data as any).data ?? data;
    if (!chats.value.find((c) => c.id === chat.id)) {
      chats.value.push(chat);
    }
    return chat;
  }

  return {
    chats,
    activeChat,
    messages,
    messagesLoading,
    hasMoreMessages,
    typingUsers,
    loadChats,
    openChat,
    loadMessages,
    loadMoreMessages,
    addMessage,
    setTyping,
    createDirectChat,
  };
});
