import React from 'react';
import { View, Text } from 'react-native';
import { CoachTip } from '../lib/coachEngine';

export const CoachTips = ({ tips }: { tips: CoachTip[] }) => {
  if (tips.length === 0) return null;

  return (
    <View className="mb-6">
      <Text className="text-lg font-bold text-slate-800 mb-2">Coach Insights</Text>
      {tips.map(tip => (
        <View 
          key={tip.id} 
          className={`p-4 rounded-xl mb-2 border-l-4 ${
            tip.severity === 'alert' ? 'bg-red-50 border-red-500' :
            tip.severity === 'warning' ? 'bg-orange-50 border-orange-400' :
            'bg-blue-50 border-blue-500'
          }`}
        >
          <Text className={`font-bold ${
             tip.severity === 'alert' ? 'text-red-800' :
             tip.severity === 'warning' ? 'text-orange-800' :
             'text-blue-800'
          }`}>
            {tip.title}
          </Text>
          <Text className="text-slate-600 text-sm mt-1 leading-5">
            {tip.message}
          </Text>
        </View>
      ))}
    </View>
  );
};