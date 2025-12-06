import React from 'react';
import { View, Text, TouchableOpacity, DimensionValue } from 'react-native';
import { SleepSession, ScheduleBlock } from '../types';
import { differenceInMinutes, startOfDay, isSameDay, parseISO } from 'date-fns';

interface Props {
  date: Date;
  sessions: SleepSession[];
  schedule: ScheduleBlock[];
  onSessionPress?: (id: string) => void;
}

export const DailyTimeline = ({ date, sessions, schedule, onSessionPress }: Props) => {
  const dayStart = startOfDay(date);
  const totalMinutes = 24 * 60;

  const getStyle = (startISO: string, endISO: string) => {
    const start = parseISO(startISO);
    const end = parseISO(endISO);
    
    const startMin = Math.max(0, differenceInMinutes(start, dayStart));
    const duration = differenceInMinutes(end, start);
    
    const leftPct = (startMin / totalMinutes) * 100;
    const widthPct = (duration / totalMinutes) * 100;

    // FIX: Cast to DimensionValue
    return { 
      left: `${leftPct}%` as DimensionValue, 
      width: `${widthPct}%` as DimensionValue 
    };
  };

  const todaysSessions = sessions.filter(s => 
    !s.deleted && isSameDay(parseISO(s.startISO), date)
  );

  return (
    <View className="my-4">
      <View className="flex-row justify-between mb-1">
        <Text className="text-xs text-slate-400">12am</Text>
        <Text className="text-xs text-slate-400">6am</Text>
        <Text className="text-xs text-slate-400">12pm</Text>
        <Text className="text-xs text-slate-400">6pm</Text>
        <Text className="text-xs text-slate-400">12am</Text>
      </View>
      
      <View className="h-12 bg-slate-200 rounded-full relative overflow-hidden w-full">
        {schedule.map((block) => (
          <View
            key={block.id}
            className="absolute h-full bg-indigo-200 opacity-50 border-l border-r border-indigo-300"
            style={getStyle(block.startISO, block.endISO)}
          />
        ))}
        {todaysSessions.map((session) => (
          <TouchableOpacity
            key={session.id}
            onPress={() => onSessionPress?.(session.id)}
            className="absolute h-full bg-indigo-600 rounded-sm border-white border-2"
            style={getStyle(session.startISO, session.endISO)}
          />
        ))}
        {isSameDay(new Date(), date) && (
          <View 
            className="absolute h-full w-0.5 bg-red-500 z-10"
            style={{ 
              left: `${(differenceInMinutes(new Date(), dayStart) / totalMinutes) * 100}%` as DimensionValue 
            }}
          />
        )}
      </View>
      <Text className="text-center text-xs text-slate-400 mt-1">
        Tap a blue block to edit
      </Text>
    </View>
  );
};