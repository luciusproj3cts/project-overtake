import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { Screen } from '../Screen';

describe('Screen', () => {
  it('renders an uppercase title as a header above its content', async () => {
    await render(
      <Screen title="Ranks">
        <Text>Body content</Text>
      </Screen>,
    );

    expect(screen.getByRole('header', { name: 'RANKS' })).toBeTruthy();
    expect(screen.getByText('Body content')).toBeTruthy();
  });

  it('renders without a title', async () => {
    await render(
      <Screen>
        <Text>Only content</Text>
      </Screen>,
    );

    expect(screen.queryByRole('header')).toBeNull();
    expect(screen.getByText('Only content')).toBeTruthy();
  });
});
