<template>
  <div class="call-controls">
    <button
      class="ctrl-btn"
      :class="{ disabled: !audioEnabled }"
      @click="emit('toggle-audio')"
      :title="audioEnabled ? 'Mute' : 'Unmute'"
    >
      {{ audioEnabled ? '🎤' : '🔇' }}
    </button>

    <button
      v-if="callType === 'video'"
      class="ctrl-btn"
      :class="{ disabled: !videoEnabled }"
      @click="emit('toggle-video')"
      :title="videoEnabled ? 'Turn off camera' : 'Turn on camera'"
    >
      {{ videoEnabled ? '📹' : '🚫' }}
    </button>

    <button class="ctrl-btn end-btn" @click="emit('end-call')" title="End call">
      📵
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  audioEnabled: boolean;
  videoEnabled: boolean;
  callType: 'audio' | 'video';
}>();

const emit = defineEmits<{
  (e: 'toggle-audio'): void;
  (e: 'toggle-video'): void;
  (e: 'end-call'): void;
}>();
</script>
