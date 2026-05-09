<template>
  <div class="chats-view">
    <aside class="sidebar">
      <div class="sidebar-header">
        <h2>Messenger</h2>
        <button class="icon-btn" @click="showSearch = !showSearch" title="New chat">+</button>
        <button class="icon-btn" @click="authStore.logout()" title="Logout">⎋</button>
      </div>

      <div v-if="showSearch" class="user-search">
        <input
          v-model="searchQuery"
          @input="onSearch"
          placeholder="Search users..."
          class="search-input"
        />
        <ul v-if="searchResults.length" class="search-results">
          <li
            v-for="u in searchResults"
            :key="u.id"
            @click="startChat(u.id)"
            class="search-result-item"
          >
            <Avatar :username="u.username" :avatar-url="u.avatarUrl" size="sm" />
            <span>{{ u.username }}</span>
          </li>
        </ul>
      </div>

      <ChatList :chats="chatsStore.chats" :active-chat-id="activeChatId" />
    </aside>

    <main class="main-content">
      <div v-if="!activeChatId" class="empty-state">
        <p>Select a chat to start messaging</p>
      </div>
      <RouterView v-else />
    </main>

    <IncomingCall v-if="callsStore.state === 'incoming'" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import { useChatsStore } from '@/stores/chats.store';
import { useCallsStore } from '@/stores/calls.store';
import { useSocket } from '@/composables/useSocket';
import client from '@/api/client';
import ChatList from '@/components/chat/ChatList.vue';
import IncomingCall from '@/components/call/IncomingCall.vue';
import Avatar from '@/components/ui/Avatar.vue';

const authStore = useAuthStore();
const chatsStore = useChatsStore();
const callsStore = useCallsStore();
const { connect, disconnect } = useSocket();
const route = useRoute();

const showSearch = ref(false);
const searchQuery = ref('');
const searchResults = ref<any[]>([]);

const activeChatId = computed(() => route.params.id as string | undefined);

onMounted(async () => {
  connect();
  await chatsStore.loadChats();
});

onUnmounted(() => {
  disconnect();
});

let searchTimeout: ReturnType<typeof setTimeout>;

function onSearch() {
  clearTimeout(searchTimeout);
  if (!searchQuery.value.trim()) {
    searchResults.value = [];
    return;
  }
  searchTimeout = setTimeout(async () => {
    const { data } = await client.get('/users/search', { params: { q: searchQuery.value } });
    searchResults.value = Array.isArray(data) ? data : data.data ?? [];
  }, 300);
}

async function startChat(userId: string) {
  const chat = await chatsStore.createDirectChat(userId);
  showSearch.value = false;
  searchQuery.value = '';
  searchResults.value = [];
}
</script>
