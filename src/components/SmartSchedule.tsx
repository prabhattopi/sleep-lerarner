import React from 'react';
import { View, Text } from 'react-native';
import { ScheduleBlock } from '../types';
import { formatDate } from '../lib/dateUtils';

interface Props {
  schedule: ScheduleBlock[];
}

export const SmartSchedule = ({ schedule }: Props) => {
  if (schedule.length === 0) return null;

  const next = schedule[0]; // The immediate next block

  return (
    <View className="bg-gradient-to-r from-indigo-500 to-purple-600 bg-indigo-600 p-5 rounded-2xl shadow-md mb-6">
      <View className="flex-row justify-between items-start">
        <View>
          <Text className="text-indigo-100 font-medium mb-1 uppercase text-xs tracking-wider">
            Recommended Schedule
          </Text>
          <Text className="text-white text-2xl font-bold">
            {next.kind === 'nap' ? 'Next Nap' : 'Bedtime'}
          </Text>
          <Text className="text-white text-3xl font-bold mt-1">
            {formatDate(next.startISO, 'h:mm a')}
          </Text>
          <Text className="text-indigo-200 text-sm mt-1">
            until {formatDate(next.endISO, 'h:mm a')}
          </Text>
        </View>
        
        {/* Confidence Badge */}
        <View className="bg-white/20 px-3 py-1 rounded-full">
          <Text className="text-white text-xs font-bold">
            {Math.round(next.confidence * 100)}% Match
          </Text>
        </View>
      </View>

      <View className="mt-4 pt-4 border-t border-white/10">
        <Text className="text-indigo-100 text-sm italic">
          &quot;💡 {next.rationale}&quot;
        </Text>
      </View>
    </View>
  );
};