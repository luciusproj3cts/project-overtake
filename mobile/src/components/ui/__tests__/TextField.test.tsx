import { fireEvent, render, screen } from '@testing-library/react-native';

import { colors } from '../../../theme/tokens';
import { TextField } from '../TextField';

describe('TextField', () => {
  it('shows its label in uppercase and the error message', async () => {
    await render(
      <TextField label="Username" value="" onChangeText={jest.fn()} error="Username taken" />,
    );

    expect(screen.getByText('USERNAME')).toBeTruthy();
    expect(screen.getByText('Username taken')).toBeTruthy();
  });

  it('passes typed text to onChangeText', async () => {
    const onChangeText = jest.fn();
    await render(<TextField label="Username" value="" onChangeText={onChangeText} />);

    await fireEvent.changeText(screen.getByLabelText('Username'), 'lucius');

    expect(onChangeText).toHaveBeenCalledWith('lucius');
  });

  it('uses a danger border when there is an error', async () => {
    await render(
      <TextField label="Username" value="" onChangeText={jest.fn()} error="Too short" />,
    );

    expect(screen.getByLabelText('Username')).toHaveStyle({ borderColor: colors.danger });
  });

  it('thickens its border to 4 px while focused', async () => {
    await render(<TextField label="Username" value="" onChangeText={jest.fn()} />);
    const input = screen.getByLabelText('Username');
    expect(input).toHaveStyle({ borderWidth: 3 });

    await fireEvent(input, 'focus');

    expect(input).toHaveStyle({ borderWidth: 4 });
  });

  it('passes the keyboard type and autofill hint to the phone', async () => {
    await render(
      <TextField
        label="Email"
        value=""
        onChangeText={jest.fn()}
        keyboardType="email-address"
        autoComplete="email"
      />,
    );
    const input = screen.getByLabelText('Email');

    expect(input.props.keyboardType).toBe('email-address');
    expect(input.props.autoComplete).toBe('email');
  });
});
