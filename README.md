# LIFEQUEST

> Your life. Your quests. Your world.

LIFEQUEST turns real-life goals and habits into RPG quests. Complete quests to earn XP, level
up, unlock achievements, and grow a personal virtual world.

## Tech stack

- [Expo](https://docs.expo.dev/versions/v57.0.0/) (SDK 57) + React Native 0.86 + React 19
- [Expo Router](https://docs.expo.dev/router/introduction/) for file-based navigation
- [Zustand](https://zustand.docs.pmnd.rs/) for state management, persisted to
  `@react-native-async-storage/async-storage`
- TypeScript in strict mode

## Project structure

```
src/
  app/            expo-router routes (screens, tab layout)
  components/ui/  reusable design-system components
  constants/      static metadata (quest categories, etc.)
  data/           seed/default data
  hooks/          shared hooks
  models/         TypeScript domain types
  services/       storage, haptics and other side-effect wrappers
  store/          zustand stores
  theme/          colors, spacing, typography, shadows
  utils/          pure helpers (XP curve, streaks, dates)
```

## Getting started

```sh
npm install
npm start
```

## Scripts

- `npm start` / `npm run android` / `npm run ios` / `npm run web` — run the app
- `npm run lint` — ESLint
- `npm run typecheck` — TypeScript
- `npm test` — run the Jest test suite once
- `npm run test:watch` — run Jest in watch mode
