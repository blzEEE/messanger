<template>
  <div class="call-view">
    <VideoCall
      v-if="callsStore.state !== 'idle'"
      :local-stream="localStream"
      :remote-stream="remoteStream"
      :call-type="callsStore.callType"
      :call-state="callsStore.state"
      @end="endCall"
    />
    <div v-else class="call-ended">
      <p>Call ended</p>
      <button class="btn-primary" @click="router.push('/chats')">Back to chats</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useCallsStore } from '@/stores/calls.store';
import { useWebRTC } from '@/composables/useWebRTC';
import { useMedia } from '@/composables/useMedia';
import { useSocket } from '@/composables/useSocket';
import VideoCall from '@/components/call/VideoCall.vue';

const router = useRouter();
const callsStore = useCallsStore();
const { localStream, remoteStream, startCall, stopCall } = useWebRTC();
const { getUserMedia, stopMedia } = useMedia();
const { emit } = useSocket();

onMounted(async () => {
  const isVideo = callsStore.callType === 'video';
  const stream = await getUserMedia(isVideo, true);
  if (!stream) {
    callsStore.endCall();
    router.push('/chats');
    return;
  }

  const isInitiator = callsStore.state === 'outgoing';
  await startCall(stream, isInitiator);

  if (callsStore.state === 'incoming') {
    emit('call:accept', { callId: callsStore.callId });
    callsStore.setActive();
  }
});

onUnmounted(() => {
  stopCall();
  stopMedia();
});

function endCall() {
  emit('call:end', { callId: callsStore.callId });
  callsStore.endCall();
  stopCall();
  stopMedia();
  router.push('/chats');
}
</script>
