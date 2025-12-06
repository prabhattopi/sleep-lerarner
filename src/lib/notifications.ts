import * as Notifications from 'expo-notifications';
import { ScheduleBlock } from '../types';
import { differenceInMinutes, parseISO } from 'date-fns';
import { Platform } from 'react-native';

// 1. Configure Global Behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// 2. Request Permissions & Setup Channel
export const registerForPushNotificationsAsync = async () => {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX, // <--- Forces popup
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  
  return finalStatus === 'granted';
};

// 3. The Scheduler
export const scheduleSleepNotifications = async (schedule: ScheduleBlock[]) => {
  await Notifications.cancelAllScheduledNotificationsAsync();
  const now = new Date();

  for (const block of schedule) {
    const start = parseISO(block.startISO);
    
    // Schedule if > 0 minutes away (allows your 2-minute demo)
    if (differenceInMinutes(start, now) > 0) {
      
      const windDownTime = new Date(start.getTime() - 15 * 60000);
      if (windDownTime > now) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: "Wind Down Time 🍃",
            body: `Upcoming ${block.kind} in 15 mins. Dim the lights!`,
            sound: true,
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: windDownTime,
          }, 
        });
      }

      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Sleep Window Starts 🌙",
          body: `Target time for ${block.kind} is now. Good luck!`,
          sound: true,
        },
        trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: start,
        },
      });
    }
  }
};