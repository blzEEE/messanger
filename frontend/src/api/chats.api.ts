import client from './client';
import type { Chat, Message } from '@/stores/chats.store';

export const chatsApi = {
  getChats: () => client.get<Chat[]>('/chats'),

  createDirectChat: (targetUserId: string) =>
    client.post<Chat>('/chats', { type: 'direct', targetUserId }),

  createGroupChat: (name: string, memberIds: string[]) =>
    client.post<Chat>('/chats', { type: 'group', name, memberIds }),

  getChat: (id: string) => client.get<Chat>(`/chats/${id}`),

  getMessages: (chatId: string, cursor?: string, limit = 50) =>
    client.get<Message[]>(`/chats/${chatId}/messages`, {
      params: { cursor, limit },
    }),

  getMembers: (chatId: string) => client.get(`/chats/${chatId}/members`),
};
