import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

describe('app shell', () => {
  it('opens on the DRIVE tab with the four tabs', async () => {
    await renderRouter('./app');

    expect(await screen.findByRole('header', { name: 'DRIVE' })).toBeTruthy();
    expect(screen).toHavePathname('/drive');
    expect(screen.getAllByRole('tab').map((tab) => tab.props.accessibilityLabel)).toEqual([
      'DRIVE',
      'RANKS',
      'SOCIAL',
      'PROFILE',
    ]);
  });

  it('lists trips under START on the Drive screen', async () => {
    await renderRouter('./app');

    expect(await screen.findByText('START')).toBeTruthy();
    expect(screen.getByRole('header', { name: 'TRIPS' })).toBeTruthy();
  });

  it.each([
    ['RANKS', '/ranks'],
    ['SOCIAL', '/social'],
    ['PROFILE', '/profile'],
  ])('switches to %s when its tab is pressed', async (label, pathname) => {
    await renderRouter('./app');
    await screen.findByRole('header', { name: 'DRIVE' });

    await fireEvent.press(screen.getByRole('tab', { name: label }));

    expect(await screen.findByRole('header', { name: label })).toBeTruthy();
    expect(screen).toHavePathname(pathname);
  });
});
