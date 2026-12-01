import { fireEvent, render, screen } from '@testing-library/react-native';

import { colors } from '../../../theme/tokens';
import { Button } from '../Button';

describe('Button', () => {
  it('renders its label in uppercase', async () => {
    await render(<Button label="Save car" onPress={jest.fn()} />);

    expect(screen.getByText('SAVE CAR')).toBeTruthy();
  });

  it('calls onPress once when pressed', async () => {
    const onPress = jest.fn();
    await render(<Button label="Save car" onPress={onPress} />);

    await fireEvent.press(screen.getByRole('button'));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('ignores presses while disabled', async () => {
    const onPress = jest.fn();
    await render(<Button label="Save" onPress={onPress} disabled />);

    await fireEvent.press(screen.getByRole('button'));

    expect(onPress).not.toHaveBeenCalled();
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('while loading: reports busy, shows a spinner next to the label and ignores presses', async () => {
    const onPress = jest.fn();
    await render(<Button label="Saving" onPress={onPress} loading />);
    const button = screen.getByRole('button');

    await fireEvent.press(button);

    expect(onPress).not.toHaveBeenCalled();
    expect(button).toBeBusy();
    expect(screen.getByLabelText('Loading')).toBeTruthy();
    expect(screen.getByText('SAVING')).toBeTruthy();
  });

  it('shows an optional icon before the label, swapped for the spinner while loading', async () => {
    const icon = { uri: 'icon.png' };
    await render(<Button label="Continue" onPress={jest.fn()} icon={icon} />);
    expect(screen.getByTestId('button-icon')).toBeTruthy();

    await render(<Button label="Continue" onPress={jest.fn()} icon={icon} loading />);
    expect(screen.queryByTestId('button-icon')).toBeNull();
    expect(screen.getByLabelText('Loading')).toBeTruthy();
  });

  it('drops its hard shadow and shifts 6 px while pressed in', async () => {
    await render(<Button label="Save" onPress={jest.fn()} />);
    const button = screen.getByRole('button');
    expect(button).toHaveStyle({ boxShadow: `6px 6px 0px ${colors.ink}` });

    await fireEvent(button, 'pressIn');

    expect(button).toHaveStyle({ transform: [{ translateX: 6 }, { translateY: 6 }] });
    expect(button).not.toHaveStyle({ boxShadow: `6px 6px 0px ${colors.ink}` });
  });

  it.each([
    ['primary', colors.accent],
    ['secondary', 'transparent'],
    ['danger', colors.danger],
  ] as const)('%s variant has the %s fill', async (variant, fill) => {
    await render(<Button label="Go" variant={variant} onPress={jest.fn()} />);

    expect(screen.getByRole('button')).toHaveStyle({ backgroundColor: fill });
  });
});
