import { ref, onUnmounted } from 'vue';
import SimplePeer from 'simple-peer';
import { useSocket } from './useSocket';
import { useCallsStore } from '@/stores/calls.store';

const STUN_URL = 'stun:stun.l.google.com:19302';
const TURN_URL = import.meta.env.VITE_TURN_URL || '';
const TURN_USERNAME = import.meta.env.VITE_TURN_USERNAME || '';
const TURN_CREDENTIAL = import.meta.env.VITE_TURN_CREDENTIAL || '';

function getIceConfig(): RTCConfiguration {
  const servers: RTCIceServer[] = [{ urls: STUN_URL }];
  if (TURN_URL) {
    servers.push({ urls: TURN_URL, username: TURN_USERNAME, credential: TURN_CREDENTIAL });
  }
  return { iceServers: servers };
}

export function useWebRTC() {
  const localStream = ref<MediaStream | null>(null);
  const remoteStream = ref<MediaStream | null>(null);
  const peer = ref<SimplePeer.Instance | null>(null);
  const { getSocket } = useSocket();
  const callsStore = useCallsStore();

  function registerSignalingListeners() {
    const socket = getSocket();
    if (!socket) return;

    socket.on('call:offer', ({ callId, sdp }: { callId: string; sdp: RTCSessionDescriptionInit }) => {
      if (callId !== callsStore.callId) return;
      peer.value?.signal(sdp);
    });

    socket.on('call:answer', ({ callId, sdp }: { callId: string; sdp: RTCSessionDescriptionInit }) => {
      if (callId !== callsStore.callId) return;
      peer.value?.signal(sdp);
    });

    socket.on('call:ice', ({ callId, candidate }: { callId: string; candidate: RTCIceCandidateInit }) => {
      if (callId !== callsStore.callId) return;
      peer.value?.signal({ type: 'candidate', candidate });
    });
  }

  async function startCall(stream: MediaStream, initiator: boolean) {
    localStream.value = stream;
    const socket = getSocket();

    peer.value = new SimplePeer({
      initiator,
      stream,
      trickle: true,
      config: getIceConfig(),
    });

    peer.value.on('signal', (data: SimplePeer.SignalData) => {
      const callId = callsStore.callId;
      if (!callId) return;

      if (data.type === 'offer') {
        socket?.emit('call:offer', { callId, sdp: data });
      } else if (data.type === 'answer') {
        socket?.emit('call:answer', { callId, sdp: data });
      } else if ('candidate' in data) {
        socket?.emit('call:ice', { callId, candidate: data.candidate });
      }
    });

    peer.value.on('stream', (stream: MediaStream) => {
      remoteStream.value = stream;
    });

    peer.value.on('error', (err: Error) => {
      console.error('WebRTC error:', err);
    });

    registerSignalingListeners();
  }

  function stopCall() {
    peer.value?.destroy();
    peer.value = null;
    localStream.value?.getTracks().forEach((t) => t.stop());
    localStream.value = null;
    remoteStream.value = null;
  }

  onUnmounted(() => {
    stopCall();
  });

  return { localStream, remoteStream, startCall, stopCall };
}
