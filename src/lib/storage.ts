
import { StateStorage } from 'zustand/middleware';
import { createMMKV } from 'react-native-mmkv'
export const storage = createMMKV({
  id: 'sleep-learner-storage',
  encryptionKey: 'hunter2', // In prod, manage this via secure keystore
});

// Zustand middleware adapter
export const zustandStorage: StateStorage = {
  setItem: (name, value) => {
    return storage.set(name, value);
  },
  getItem: (name) => {
    const value = storage.getString(name);
    return value ?? null;
  },
  removeItem: (name) => {
    return storage.remove(name);
  },
};