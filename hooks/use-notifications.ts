import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';

import { useStore } from '@/store';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export function useNotifications() {
  const settings = useStore((s) => s.notificationSettings);

  const requestPermissions = async (): Promise<boolean> => {
    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  };

  const scheduleMileageReminder = async (intervalDays: number) => {
    await Notifications.cancelAllScheduledNotificationsAsync();
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Service Control',
        body: '¿Cuántos km tiene tu auto hoy? Recordá actualizar el kilometraje.',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: intervalDays * 24 * 60 * 60,
        repeats: true,
      },
    });
  };

  const cancelReminders = async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();
  };

  useEffect(() => {
    if (settings.enabled) {
      scheduleMileageReminder(settings.intervalDays);
    } else {
      cancelReminders();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.enabled, settings.intervalDays]);

  return { requestPermissions, scheduleMileageReminder, cancelReminders };
}
