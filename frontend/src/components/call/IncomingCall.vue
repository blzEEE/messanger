<template>
  <div class="incoming-call-overlay">
    <div class="incoming-call-card">
      <Avatar
        :username="callData.callerUsername"
        :avatar-url="callData.callerAvatarUrl"
        size="lg"
      />
      <h3>{{ callData.callerUsername }}</h3>
      <p class="call-type-label">Incoming {{ callData.callType }} call</p>

      <div class="call-actions">
        <button class="btn-decline" @click="decline">✕ Decline</button>
        <button class="btn-accept" @click="accept">✓ Accept</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useCallsStore } from '@/stores/calls.store';
import { useSocket } from '@/composables/useSocket';
import Avatar from '@/components/ui/Avatar.vue';

const callsStore = useCallsStore();
const { emit } = useSocket();
const router = useRouter();

const callData = computed(() => callsStore.incomingCallData!);

function accept() {
  router.push(`/calls/${callData.value.callId}`);
}

function decline() {
  emit('call:decline', { callId: callData.value.callId });
  callsStore.endCall();
}
</script>
