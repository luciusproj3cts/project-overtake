import { fireEvent, render, screen } from '@testing-library/react-native';

import { colors } from '../../../theme/tokens';
import { PhotoBox } from '../PhotoBox';

describe('PhotoBox', () => {
  it('shows a paperDeep placeholder with an uppercase label when there is no photo', async () => {
    await render(<PhotoBox label="Add photo" size={120} />);

    expect(screen.getByText('ADD PHOTO')).toBeTruthy();
    expect(screen.getByLabelText('Add photo')).toHaveStyle({
      backgroundColor: colors.paperDeep,
      width: 120,
      height: 120,
    });
  });

  it('shows the photo instead of the placeholder when a uri is given', async () => {
    await render(<PhotoBox label="Car photo" uri="https://example.com/car.jpg" size={120} />);

    expect(screen.queryByText('CAR PHOTO')).toBeNull();
    expect(screen.getByRole('image').props.source).toEqual({ uri: 'https://example.com/car.jpg' });
  });

  it('is a button that calls onPress when one is given', async () => {
    const onPress = jest.fn();
    await render(<PhotoBox label="Add photo" size={120} onPress={onPress} />);

    await fireEvent.press(screen.getByRole('button'));

    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
