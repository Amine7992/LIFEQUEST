import { Text } from 'react-native';
import TestRenderer, { act } from 'react-test-renderer';
import { useAppReady } from '../useAppReady';
import { useHeroStore } from '@/store/heroStore';
import { useQuestStore } from '@/store/questStore';
import { useAchievementStore } from '@/store/achievementStore';
import { useSettingsStore } from '@/store/settingsStore';

// React 19's test renderer only flushes scheduler work synchronously inside act()
// when it knows it's running in a test environment.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function Probe() {
  const ready = useAppReady();
  return <Text>{ready ? 'ready' : 'not-ready'}</Text>;
}

function setAllHydrated(value: boolean) {
  act(() => {
    useHeroStore.setState({ hasHydrated: value });
    useQuestStore.setState({ hasHydrated: value });
    useAchievementStore.setState({ hasHydrated: value });
    useSettingsStore.setState({ hasHydrated: value });
  });
}

describe('useAppReady', () => {
  let renderer: TestRenderer.ReactTestRenderer | undefined;

  afterEach(() => {
    act(() => {
      renderer?.unmount();
    });
    renderer = undefined;
  });

  it('is false until every store has hydrated', () => {
    setAllHydrated(false);
    act(() => {
      renderer = TestRenderer.create(<Probe />);
    });
    expect(renderer!.root.findByType(Text).props.children).toBe('not-ready');
  });

  it('is false if even one store has not finished hydrating', () => {
    setAllHydrated(true);
    act(() => {
      useAchievementStore.setState({ hasHydrated: false });
    });
    act(() => {
      renderer = TestRenderer.create(<Probe />);
    });
    expect(renderer!.root.findByType(Text).props.children).toBe('not-ready');
  });

  it('is true once every store has hydrated', () => {
    setAllHydrated(true);
    act(() => {
      renderer = TestRenderer.create(<Probe />);
    });
    expect(renderer!.root.findByType(Text).props.children).toBe('ready');
  });
});
