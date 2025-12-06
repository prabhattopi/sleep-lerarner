import React, { useState } from 'react';
import { View, Text, Switch, TouchableOpacity } from 'react-native';
import Slider from '@react-native-community/slider';

interface Props {
  baseWakeWindow: number;
  onPreview: (adjustment: number) => void;
  onReset: () => void;
}

export const WhatIfController = ({ baseWakeWindow, onPreview, onReset }: Props) => {
  const [active, setActive] = useState(false);
  const [adjustment, setAdjustment] = useState(0);

  const handleValueChange = (val: number) => {
    // Snap to increments of 5
    const stepped = Math.round(val / 5) * 5;
    setAdjustment(stepped);
    onPreview(stepped);
  };

  const toggle = (val: boolean) => {
    setActive(val);
    if (!val) {
      setAdjustment(0);
      onReset();
    } else {
      onPreview(adjustment);
    }
  };

  return (
    <View className="bg-slate-800 p-4 rounded-xl mb-6 mx-4">
      <View className="flex-row justify-between items-center mb-4">
        <View>
          <Text className="text-white font-bold text-lg">🔮 &quot;What If&quot; Mode</Text>
          <Text className="text-slate-400 text-xs">Simulate wake window changes</Text>
        </View>
        <Switch 
          value={active} 
          onValueChange={toggle}
          trackColor={{ false: "#334155", true: "#6366f1" }}
        />
      </View>

      {active && (
        <View>
          <View className="flex-row justify-between mb-2">
            <Text className="text-slate-300 font-bold">-{30}m</Text>
            <Text className="text-indigo-400 font-bold text-lg">
              {adjustment > 0 ? '+' : ''}{adjustment} min
              <Text className="text-slate-400 font-normal text-xs">
                {' '} ({baseWakeWindow + adjustment}m total)
              </Text>
            </Text>
            <Text className="text-slate-300 font-bold">+{30}m</Text>
          </View>
          
          <Slider
            style={{ width: '100%', height: 40 }}
            minimumValue={-30}
            maximumValue={30}
            step={5}
            value={adjustment}
            onValueChange={handleValueChange}
            minimumTrackTintColor="#818cf8"
            maximumTrackTintColor="#475569"
            thumbTintColor="#fff"
          />
          
          <Text className="text-slate-500 text-xs text-center mt-2">
            Adjusting this recalculates the schedule below immediately.
          </Text>
        </View>
      )}
    </View>
  );
};