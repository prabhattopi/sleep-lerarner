import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, Alert } from 'react-native';
import { useSleepStore } from '../src/store/useSleepStore';
import { useLearnerStore } from '../src/store/useLearnerStore';
import { DailyTimeline } from '../src/components/DailyTimeline';
import { SmartSchedule } from '../src/components/SmartSchedule';
import { CoachTips } from '../src/components/CoachTips';
import { WhatIfController } from '../src/components/WhatIfController'; 
import { formatDate, nowISO } from '../src/lib/dateUtils';
import { generateCoachTips } from '../src/lib/coachEngine';
import { generateSchedule } from '../src/lib/learnerEngine'; 
import { registerForPushNotificationsAsync, scheduleSleepNotifications } from '../src/lib/notifications';
import * as Notifications from 'expo-notifications'; // <--- Added for the Log

export default function Home() {
  const { 
    sessions, 
    activeTimerStartISO, 
    startTimer, 
    stopTimer,
    addSession, 
    deleteSession 
  } = useSleepStore();

  const { schedule: realSchedule, ewmaWakeWindowMin, ewmaNapLengthMin } = useLearnerStore();
  
  const [manualMinutes, setManualMinutes] = useState('');
  const [previewAdjustment, setPreviewAdjustment] = useState<number | null>(null);
  
  // NEW: State for the Visual Log
  const [scheduled, setScheduled] = useState<Notifications.NotificationRequest[]>([]);

  const displaySchedule = useMemo(() => {
    if (previewAdjustment === null) return realSchedule;

    const sorted = [...sessions].sort((a, b) => new Date(b.endISO).getTime() - new Date(a.endISO).getTime());
    const lastWakeUp = sorted.length > 0 ? sorted[0].endISO : null;

    return generateSchedule(
      nowISO(),
      lastWakeUp,
      ewmaWakeWindowMin + previewAdjustment,
      ewmaNapLengthMin
    );
  }, [realSchedule, previewAdjustment, sessions, ewmaWakeWindowMin, ewmaNapLengthMin]);

  const tips = useMemo(() => 
    generateCoachTips(sessions, ewmaWakeWindowMin), 
    [sessions, ewmaWakeWindowMin]
  );

  useEffect(() => {
    registerForPushNotificationsAsync();
  }, []);

  // Update schedule AND update the visual log
  useEffect(() => {
    if (realSchedule.length > 0) {
      scheduleSleepNotifications(realSchedule).then(async () => {
         const items = await Notifications.getAllScheduledNotificationsAsync();
         setScheduled(items);
      });
    }
  }, [realSchedule]);

  const handleManualAdd = () => {
    const mins = parseInt(manualMinutes);
    if (isNaN(mins) || mins <= 0) {
      Alert.alert("Invalid", "Enter valid minutes");
      return;
    }

    // --- MAGIC DEMO LOGIC ---
    let end = new Date();
    if (mins === 1) {
      const minutesAgo = (ewmaWakeWindowMin || 90) - 2; 
      end = new Date(Date.now() - minutesAgo * 60000);
    }
    const start = new Date(end.getTime() - (mins === 1 ? 60 : mins) * 60000);

    addSession({
      startISO: start.toISOString(),
      endISO: end.toISOString(),
      source: 'manual',
      quality: 3,
      notes: mins === 1 ? 'Demo Entry' : 'Manual entry'
    });
    
    setManualMinutes('');
    if (mins === 1) {
      Alert.alert("Demo Mode", "Next sleep set for 2 mins from now!");
    }
  };

  const activeSessions = sessions.filter(s => !s.deleted);
  const today = new Date();

  return (
    <ScrollView className="flex-1 bg-slate-50">
      <View className="pt-12 pb-20">
        <View className="px-4 mb-6">
          <Text className="text-3xl font-bold text-slate-900 mb-2">Sleep Learner</Text>
          <Text className="text-slate-500">Smart schedule for your baby</Text>
        </View>

        <WhatIfController 
          baseWakeWindow={ewmaWakeWindowMin}
          onPreview={setPreviewAdjustment}
          onReset={() => setPreviewAdjustment(null)}
        />

        <View className="px-4">
          <SmartSchedule schedule={displaySchedule} />
          <CoachTips tips={tips} />

          <Text className="text-lg font-bold text-slate-800 mb-2">Today&apos;s Timeline</Text>
          <View className="bg-white p-4 rounded-xl shadow-sm mb-6">
            <DailyTimeline 
              date={today} 
              sessions={activeSessions} 
              schedule={displaySchedule}
            />
          </View>

          <View className="mb-6">
            {activeTimerStartISO ? (
              <TouchableOpacity 
                onPress={() => stopTimer()}
                className="bg-indigo-600 py-4 rounded-xl items-center shadow-lg shadow-indigo-200"
              >
                <Text className="text-white font-bold text-lg">Wake Up ☀️</Text>
                <Text className="text-indigo-200 text-sm mt-1">
                  Started {formatDate(activeTimerStartISO, 'h:mm a')}
                </Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity 
                onPress={startTimer}
                className="bg-slate-900 py-4 rounded-xl items-center shadow-lg shadow-slate-300"
              >
                <Text className="text-white font-bold text-lg">Start Sleep 🌙</Text>
              </TouchableOpacity>
            )}
          </View>

          <View className="bg-white p-4 rounded-xl mb-6 border border-slate-100">
            <Text className="font-semibold text-slate-700 mb-2">Add Past Sleep</Text>
            <View className="flex-row gap-2">
              <TextInput 
                value={manualMinutes}
                onChangeText={setManualMinutes}
                keyboardType="numeric"
                className="bg-slate-50 p-3 rounded-lg flex-1 border border-slate-200"
                placeholder="Duration (mins)"
              />
              <TouchableOpacity 
                onPress={handleManualAdd}
                className="bg-slate-200 justify-center px-4 rounded-lg"
              >
                <Text className="text-slate-700 font-bold">Log</Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text className="text-lg font-bold text-slate-800 mb-4">Recent Logs</Text>
          {activeSessions.slice(0, 5).map(session => (
            <View key={session.id} className="bg-white p-4 rounded-xl mb-3 border border-slate-100 flex-row justify-between items-center">
              <View>
                <Text className="font-semibold text-slate-800">
                  {formatDate(session.startISO, 'h:mm a')} - {formatDate(session.endISO, 'h:mm a')}
                </Text>
                <Text className="text-slate-500 text-sm capitalize">
                  {session.source} • {session.quality}/5 Quality
                </Text>
              </View>
              <TouchableOpacity 
                onPress={() => deleteSession(session.id)}
                className="bg-slate-100 px-3 py-2 rounded-lg"
              >
                <Text className="text-slate-500 font-bold text-xs">Del</Text>
              </TouchableOpacity>
            </View>
          ))}

          {/* --- NEW: SYSTEM NOTIFICATION LOG (VIDEO PROOF) --- */}
          <View className="p-4 mt-6 bg-slate-200 rounded-xl mb-10">
            <Text className="font-bold text-slate-700 mb-2">🔔 System Notification Log</Text>
            {scheduled.length === 0 ? (
              <Text className="text-slate-500 italic">No pending alerts</Text>
            ) : (
              scheduled.map((n, i) => (
                <View key={i} className="mb-2 border-b border-slate-300 pb-2">
                  <Text className="font-bold text-xs text-slate-800">{n.content.title}</Text>
                  <Text className="text-xs text-slate-600">
                    Trigger Time: {new Date((n.trigger as any).value).toLocaleTimeString()}
                  </Text>
                </View>
              ))
            )}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}