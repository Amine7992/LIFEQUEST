import type { AchievementMetric, Quest } from '@/models';
import { getNovaSuggestions, type Suggestion } from '@/utils/suggestions';

export interface NovaContext {
  quests: Quest[];
  unlockedAchievementIds: Record<string, string>;
  stats: Record<AchievementMetric, number>;
}

/**
 * A source of Nova suggestions. `getSuggestions` is async so a future provider can call
 * out to a backend without changing this interface or any of its callers.
 */
export interface NovaProvider {
  getSuggestions(context: NovaContext): Promise<Suggestion[]>;
}

/** Deterministic, fully local — no network calls, no API keys, works offline. */
export const localNovaProvider: NovaProvider = {
  getSuggestions: (context) =>
    Promise.resolve(
      getNovaSuggestions(context.quests, context.unlockedAchievementIds, context.stats)
    ),
};

/**
 * The provider the app actually uses. Swap this to a remote provider once a secure backend
 * exists to broker real AI calls — the client must never hold a provider API key or call a
 * third-party AI API directly. A future `remoteNovaProvider` should POST `NovaContext` to our
 * own backend (which holds the credentials and does the actual model call) and resolve with
 * its response, keeping the same `NovaProvider` shape so nothing else in the app has to change.
 */
export const activeNovaProvider: NovaProvider = localNovaProvider;
