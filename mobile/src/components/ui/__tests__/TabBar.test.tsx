import { fireEvent, render, screen } from '@testing-library/react-native';

import { colors } from '../../../theme/tokens';
import { TabBar, type TabBarProps } from '../TabBar';

const LABELS = ['DRIVE', 'RANKS', 'SOCIAL', 'PROFILE'];
const routes = ['drive', 'ranks', 'social', 'profile'].map((name) => ({
  key: `${name}-key`,
  name,
}));

function setup(activeIndex: number, { prevented = false, bottomInset = 0 } = {}) {
  const emit = jest.fn((_event: { type: 'tabPress'; target: string; canPreventDefault: true }) => ({
    defaultPrevented: prevented,
  }));
  const navigateToTab = jest.fn();
  const props: TabBarProps = {
    state: { index: activeIndex, routes },
    emitter: { emit },
    navigateToTab,
    insets: { top: 0, right: 0, bottom: bottomInset, left: 0 },
  };
  return { emit, navigateToTab, props };
}

describe('TabBar', () => {
  it('shows the four tab labels in uppercase', async () => {
    await render(<TabBar {...setup(0).props} />);

    LABELS.forEach((label) => expect(screen.getByText(label)).toBeTruthy());
  });

  it('has exactly four tabs, each at least 56 dp tall', async () => {
    await render(<TabBar {...setup(0).props} />);

    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(4);
    tabs.forEach((tab) => expect(tab).toHaveStyle({ minHeight: 56 }));
  });

  it('marks the active tab with lime fill, a thicker top bar and the selected state', async () => {
    await render(<TabBar {...setup(1).props} />);

    const active = screen.getByRole('tab', { name: 'RANKS' });
    expect(active).toHaveStyle({ backgroundColor: colors.accent, borderTopWidth: 6 });
    expect(active).toBeSelected();

    const inactive = screen.getByRole('tab', { name: 'DRIVE' });
    expect(inactive).toHaveStyle({ backgroundColor: colors.paper, borderTopWidth: 3 });
    expect(inactive).not.toBeSelected();
  });

  it('switches to another tab when it is pressed', async () => {
    const { props, emit, navigateToTab } = setup(1);
    await render(<TabBar {...props} />);

    await fireEvent.press(screen.getByRole('tab', { name: 'DRIVE' }));

    expect(emit).toHaveBeenCalledWith({
      type: 'tabPress',
      target: 'drive-key',
      canPreventDefault: true,
    });
    expect(navigateToTab).toHaveBeenCalledWith('drive-key');
  });

  it('stays put when the active tab is pressed again', async () => {
    const { props, emit, navigateToTab } = setup(1);
    await render(<TabBar {...props} />);

    await fireEvent.press(screen.getByRole('tab', { name: 'RANKS' }));

    expect(emit).toHaveBeenCalledTimes(1);
    expect(navigateToTab).not.toHaveBeenCalled();
  });

  it('stays put when a screen prevents the tab press', async () => {
    const { props, navigateToTab } = setup(1, { prevented: true });
    await render(<TabBar {...props} />);

    await fireEvent.press(screen.getByRole('tab', { name: 'DRIVE' }));

    expect(navigateToTab).not.toHaveBeenCalled();
  });

  it('adds paper padding below the tabs for the Android navigation bar', async () => {
    await render(<TabBar {...setup(0, { bottomInset: 24 }).props} />);

    // The bar is not a single accessible element (each tab must stay separately focusable for
    // screen readers), so it is found by test ID rather than by its tablist role.
    expect(screen.getByTestId('tab-bar')).toHaveStyle({
      paddingBottom: 24,
      backgroundColor: colors.paper,
    });
  });

  it('keeps every label on one line, shrinking it rather than cutting it off', async () => {
    await render(<TabBar {...setup(0).props} />);

    LABELS.forEach((label) => {
      const text = screen.getByText(label);
      expect(text.props.numberOfLines).toBe(1);
      expect(text.props.adjustsFontSizeToFit).toBe(true);
    });
  });
});
