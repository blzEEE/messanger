import { ref } from 'vue';

export function usePush() {
  const permissionGranted = ref(false);

  async function register() {
    // Dynamic import to avoid errors in web environment
    try {
      const { PushNotifications } = await import('@capacitor/push-notifications');

      const result = await PushNotifications.requestPermissions();
      if (result.receive === 'granted') {
        await PushNotifications.register();
        permissionGranted.value = true;
      }

      PushNotifications.addListener('registration', (token) => {
        console.log('Push registration token:', token.value);
        // TODO: send token to backend
      });

      PushNotifications.addListener('pushNotificationReceived', (notification) => {
        console.log('Push received:', notification);
      });

      PushNotifications.addListener('pushNotificationActionPerformed', (action) => {
        console.log('Push action:', action);
      });
    } catch {
      // Running in web — push not available
    }
  }

  return { permissionGranted, register };
}
