import { defineStore } from 'pinia';
import { ref } from 'vue';

export type CallState = 'idle' | 'incoming' | 'outgoing' | 'active';

export interface IncomingCallData {
  callId: string;
  callerId: string;
  callerUsername: string;
  callerAvatarUrl: string | null;
  callType: 'audio' | 'video';
}

export const useCallsStore = defineStore('calls', () => {
  const state = ref<CallState>('idle');
  const callId = ref<string | null>(null);
  const callType = ref<'audio' | 'video'>('audio');
  const remoteUserId = ref<string | null>(null);
  const incomingCallData = ref<IncomingCallData | null>(null);

  function setIncoming(data: IncomingCallData) {
    state.value = 'incoming';
    callId.value = data.callId;
    callType.value = data.callType;
    remoteUserId.value = data.callerId;
    incomingCallData.value = data;
  }

  function setOutgoing(id: string, targetUserId: string, type: 'audio' | 'video') {
    state.value = 'outgoing';
    callId.value = id;
    callType.value = type;
    remoteUserId.value = targetUserId;
    incomingCallData.value = null;
  }

  function setActive() {
    state.value = 'active';
    incomingCallData.value = null;
  }

  function endCall() {
    state.value = 'idle';
    callId.value = null;
    remoteUserId.value = null;
    incomingCallData.value = null;
  }

  return {
    state,
    callId,
    callType,
    remoteUserId,
    incomingCallData,
    setIncoming,
    setOutgoing,
    setActive,
    endCall,
  };
});
