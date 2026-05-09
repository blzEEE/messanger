import { ref } from 'vue';

export function useMedia() {
  const stream = ref<MediaStream | null>(null);
  const audioEnabled = ref(true);
  const videoEnabled = ref(true);
  const error = ref<string | null>(null);

  async function getUserMedia(video = true, audio = true): Promise<MediaStream | null> {
    try {
      stream.value = await navigator.mediaDevices.getUserMedia({ video, audio });
      audioEnabled.value = audio;
      videoEnabled.value = video;
      return stream.value;
    } catch (e: any) {
      error.value = e.message;
      return null;
    }
  }

  function toggleAudio() {
    if (!stream.value) return;
    stream.value.getAudioTracks().forEach((track) => {
      track.enabled = !track.enabled;
    });
    audioEnabled.value = !audioEnabled.value;
  }

  function toggleVideo() {
    if (!stream.value) return;
    stream.value.getVideoTracks().forEach((track) => {
      track.enabled = !track.enabled;
    });
    videoEnabled.value = !videoEnabled.value;
  }

  async function switchCamera() {
    if (!stream.value) return;
    const videoTrack = stream.value.getVideoTracks()[0];
    if (!videoTrack) return;

    const devices = await navigator.mediaDevices.enumerateDevices();
    const cameras = devices.filter((d) => d.kind === 'videoinput');
    if (cameras.length < 2) return;

    const currentId = videoTrack.getSettings().deviceId;
    const next = cameras.find((c) => c.deviceId !== currentId) || cameras[0];

    const newStream = await navigator.mediaDevices.getUserMedia({
      video: { deviceId: { exact: next.deviceId } },
    });

    const newTrack = newStream.getVideoTracks()[0];
    stream.value.removeTrack(videoTrack);
    videoTrack.stop();
    stream.value.addTrack(newTrack);
  }

  function stopMedia() {
    stream.value?.getTracks().forEach((t) => t.stop());
    stream.value = null;
  }

  return { stream, audioEnabled, videoEnabled, error, getUserMedia, toggleAudio, toggleVideo, switchCamera, stopMedia };
}
