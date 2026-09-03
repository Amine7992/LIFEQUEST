import { Text } from 'react-native';
import TestRenderer, { act } from 'react-test-renderer';
import { ErrorBoundary } from '../ErrorBoundary';

// React 19's test renderer only flushes scheduler work synchronously inside act()
// when it knows it's running in a test environment.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function textsIn(renderer: TestRenderer.ReactTestRenderer): unknown[] {
  return renderer.root.findAllByType(Text).map((node) => node.props.children);
}

describe('ErrorBoundary', () => {
  const originalConsoleError = console.error;

  beforeEach(() => {
    console.error = jest.fn();
  });

  afterEach(() => {
    console.error = originalConsoleError;
  });

  it('renders children normally when nothing throws', () => {
    let renderer: TestRenderer.ReactTestRenderer;
    act(() => {
      renderer = TestRenderer.create(
        <ErrorBoundary>
          <Text>Hello</Text>
        </ErrorBoundary>
      );
    });

    expect(textsIn(renderer!)).toContain('Hello');
  });

  it('shows a fallback when a child throws, and recovers on retry', () => {
    let shouldThrow = true;
    function Bomb() {
      if (shouldThrow) throw new Error('boom');
      return <Text>Recovered</Text>;
    }

    let renderer: TestRenderer.ReactTestRenderer;
    act(() => {
      renderer = TestRenderer.create(
        <ErrorBoundary>
          <Bomb />
        </ErrorBoundary>
      );
    });

    expect(textsIn(renderer!)).toContain('Something went wrong');

    shouldThrow = false;
    const boundary = renderer!.root.findByType(ErrorBoundary).instance as ErrorBoundary;
    act(() => {
      boundary.handleRetry();
    });

    expect(textsIn(renderer!)).toContain('Recovered');
  });
});
