import { render, screen } from '@testing-library/react-native';

import Index from '../../app/index';

describe('root index screen', () => {
  it('renders the OVERTAKE wordmark without crashing', async () => {
    await render(<Index />);

    expect(screen.getByText('OVERTAKE')).toBeTruthy();
  });
});
