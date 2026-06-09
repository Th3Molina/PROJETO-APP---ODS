import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function notifyReportCreated(title = 'Denúncia registrada') {
  const permission = await Notifications.requestPermissionsAsync();
  if (!permission.granted) return;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'AquaReport 💧',
      body: `${title} foi enviada e já aparece no mapa da comunidade.`,
      sound: true,
    },
    trigger: null,
  });
}
