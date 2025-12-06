import "../global.css";
import { Stack } from "expo-router";
import { View, Button, Alert } from "react-native";
import { storage } from "../src/lib/storage";
import { useSleepStore } from "../src/store/useSleepStore";
import { useLearnerStore } from "../src/store/useLearnerStore";

export default function RootLayout() {
  const handleReset = () => {
    Alert.alert("Reset App?", "This wipes all data.", [
      { text: "Cancel" },
      { 
        text: "Wipe", 
        style: 'destructive',
        onPress: () => {
          storage.clearAll();
          // Reload stores to reflect empty state
          useSleepStore.persist.clearStorage();
          useLearnerStore.persist.clearStorage();
          // Force reload app (native reload is best, but this works for demo)
          Alert.alert("Data Wiped", "Please restart the app.");
        } 
      }
    ]);
  };

  return (
    <View className="flex-1 bg-slate-50">
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#fff' },
          headerShadowVisible: false,
          headerTitleStyle: { fontWeight: 'bold' },
          contentStyle: { backgroundColor: '#f8fafc' },
          headerRight: () => <Button title="Reset" onPress={handleReset} />
        }}
      />
    </View>
  );
}