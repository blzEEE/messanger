<template>
  <div class="video-call">
    <div class="video-remote">
      <video
        v-if="remoteStream && callType === 'video'"
        ref="remoteVideo"
        autoplay
        playsinline
        class="remote-video"
      />
      <div v-else class="audio-call-placeholder">
        <div class="call-avatar">📞</div>
        <p>{{ callState === 'outgoing' ? 'Calling...' : 'In call' }}</p>
      </div>
    </div>

    <div class="video-local" v-if="localStream && callType === 'video'">
      <video ref="localVideo" autoplay muted playsinline class="local-video" />
    </div>

    <CallControls
      :audio-enabled="audioEnabled"
      :video-enabled="videoEnabled"
      :call-type="callType"
      @toggle-audio="toggleAudio"
      @toggle-video="toggleVideo"
      @end-call="emit('end')"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import CallControls from './CallControls.vue';

const props = defineProps<{
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  callType: 'audio' | 'video';
  callState: string;
}>();

const emit = defineEmits<{
  (e: 'end'): void;
}>();

const localVideo = ref<HTMLVideoElement | null>(null);
const remoteVideo = ref<HTMLVideoElement | null>(null);
const audioEnabled = ref(true);
const videoEnabled = ref(true);

watch(
  () => props.localStream,
  (stream) => {
    if (localVideo.value && stream) {
      localVideo.value.srcObject = stream;
    }
  },
  { immediate: true },
);

watch(
  () => props.remoteStream,
  (stream) => {
    if (remoteVideo.value && stream) {
      remoteVideo.value.srcObject = stream;
    }
  },
  { immediate: true },
);

function toggleAudio() {
  props.localStream?.getAudioTracks().forEach((t) => {
    t.enabled = !t.enabled;
  });
  audioEnabled.value = !audioEnabled.value;
}

function toggleVideo() {
  props.localStream?.getVideoTracks().forEach((t) => {
    t.enabled = !t.enabled;
  });
  videoEnabled.value = !videoEnabled.value;
}
</script>
