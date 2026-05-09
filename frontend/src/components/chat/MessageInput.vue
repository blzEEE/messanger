<template>
  <div class="message-input">
    <label class="attach-btn" title="Attach file">
      📎
      <input type="file" style="display:none" @change="handleFile" />
    </label>

    <textarea
      v-model="text"
      @keydown.enter.exact.prevent="send"
      @keydown="onKeydown"
      @input="onInput"
      placeholder="Type a message..."
      rows="1"
      class="input-textarea"
    />

    <button
      class="send-btn"
      @click="send"
      :disabled="!text.trim() && !pendingFile"
    >
      ➤
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { mediaApi } from '@/api/media.api';

const props = defineProps<{
  chatId: string;
}>();

const emit = defineEmits<{
  (e: 'send', content: string, type: string, replyToId?: string): void;
  (e: 'typing-start'): void;
  (e: 'typing-stop'): void;
}>();

const text = ref('');
const pendingFile = ref<File | null>(null);

function onInput() {
  emit('typing-start');
}

function onKeydown() {
  emit('typing-start');
}

async function send() {
  if (pendingFile.value) {
    await uploadAndSend();
    return;
  }
  if (!text.value.trim()) return;
  emit('send', text.value.trim(), 'text');
  text.value = '';
  emit('typing-stop');
}

async function handleFile(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  pendingFile.value = file;
  await uploadAndSend();
  input.value = '';
}

async function uploadAndSend() {
  if (!pendingFile.value) return;
  const file = pendingFile.value;
  pendingFile.value = null;

  const type = file.type.startsWith('image/') ? 'image'
    : file.type.startsWith('audio/') ? 'audio'
    : file.type.startsWith('video/') ? 'video'
    : 'file';

  try {
    const { data } = await mediaApi.upload(file);
    emit('send', data.url, type);
  } catch (e) {
    console.error('Upload failed', e);
  }
}
</script>
