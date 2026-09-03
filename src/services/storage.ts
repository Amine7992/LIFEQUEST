import AsyncStorage from '@react-native-async-storage/async-storage';
import type { StateStorage } from 'zustand/middleware';

// Every method swallows AsyncStorage failures (full disk, OS-level storage issues, etc.)
// so a persistence hiccup degrades to "this write/read is lost" instead of an unhandled
// rejection that could destabilize the app.
export const zustandAsyncStorage: StateStorage = {
  getItem: async (name) => {
    try {
      return (await AsyncStorage.getItem(name)) ?? null;
    } catch {
      return null;
    }
  },
  setItem: async (name, value) => {
    try {
      await AsyncStorage.setItem(name, value);
    } catch {
      // Ignore — state remains correct in memory for this session.
    }
  },
  removeItem: async (name) => {
    try {
      await AsyncStorage.removeItem(name);
    } catch {
      // Ignore.
    }
  },
};
