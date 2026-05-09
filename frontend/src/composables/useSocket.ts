import { io, Socket } from 'socket.io-client';
import { getAccessToken } from '@/api/client';
import { useChatsStore } from '@/stores/chats.store';
import { useCallsStore } from '@/stores/calls.store';
import { usePresenceStore } from '@/stores/presence.store';
import type { Message } from '@/stores/chats.store';
import type { IncomingCallData } from '@/stores/calls.store';
import router from '@/router';

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:3000';

let socket: Socket | null = null;

export function useSocket() {
  function connect() {
    if (socket?.connected) return socket;

    socket = io(WS_URL, {
      auth: { token: getAccessToken() },
      transports: ['websocket'],
    });

    const chatsStore = useChatsStore();
    const callsStore = useCallsStore();
    const presenceStore = usePresenceStore();

    socket.on('connect', () => {
      console.log('Socket connected');
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    // Chat events
    socket.on('message:new', (message: Message) => {
      chatsStore.addMessage(message);
    });

    socket.on('typing:update', ({ chatId, userId, isTyping }: { chatId: string; userId: string; isTyping: boolean }) => {
      chatsStore.setTyping(chatId, userId, isTyping);
    });

    // Presence events
    socket.on('presence:online', ({ userId }: { userId: string }) => {
      presenceStore.setOnline(userId);
    });

    socket.on('presence:offline', ({ userId }: { userId: string }) => {
      presenceStore.setOffline(userId);
    });

    // Call events
    socket.on('call:incoming', (data: IncomingCallData) => {
      callsStore.setIncoming(data);
      router.push(`/calls/${data.callId}`);
    });

    socket.on('call:initiated', ({ callId }: { callId: string }) => {
      // callId confirmed from server
      console.log('Call initiated:', callId);
    });

    socket.on('call:accepted', ({ callId }: { callId: string }) => {
      callsStore.setActive();
    });

    socket.on('call:declined', () => {
      callsStore.endCall();
      router.push('/chats');
    });

    socket.on('call:ended', () => {
      callsStore.endCall();
      router.push('/chats');
    });

    return socket;
  }

  function disconnect() {
    socket?.disconnect();
    socket = null;
  }

  function getSocket(): Socket | null {
    return socket;
  }

  function emit(event: string, data?: unknown) {
    socket?.emit(event, data);
  }

  return { connect, disconnect, getSocket, emit };
}
