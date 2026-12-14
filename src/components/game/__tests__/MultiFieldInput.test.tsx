import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import MultiFieldInput from '../inputs/MultiFieldInput';

function setup(
  overrides: Partial<React.ComponentProps<typeof MultiFieldInput>> = {},
) {
  const onSubmit = vi.fn();
  const onSkip = vi.fn();
  render(
    <MultiFieldInput
      count={3}
      digits={1}
      allowDecimal={false}
      allowNegative={false}
      autoFocus={false}
      onSubmit={onSubmit}
      onSkip={onSkip}
      {...overrides}
    />,
  );
  const inputs = screen.getAllByRole('textbox') as HTMLInputElement[];
  return { inputs, onSubmit, onSkip };
}

describe('MultiFieldInput — auto advance', () => {
  it('moves focus to the next field after a single digit', () => {
    const { inputs } = setup();

    fireEvent.change(inputs[0]!, { target: { value: '۵' } });

    expect(inputs[0]!.value).toBe('5');
    expect(document.activeElement).toBe(inputs[1]);
  });

  it('lets the user type a whole single-digit sequence without clicking', () => {
    const { inputs, onSubmit } = setup();

    fireEvent.change(inputs[0]!, { target: { value: '۱' } });
    fireEvent.change(inputs[1]!, { target: { value: '۲' } });
    fireEvent.change(inputs[2]!, { target: { value: '۳' } });

    expect(inputs.map((input) => input.value)).toEqual(['1', '2', '3']);

    const submit = screen.getByRole('button', { name: 'تایید' });
    expect((submit as HTMLButtonElement).disabled).toBe(false);
    fireEvent.click(submit);
    expect(onSubmit).toHaveBeenCalledWith([1, 2, 3]);
  });

  it('waits for the configured number of digits', () => {
    const { inputs } = setup({ digits: 2 });

    fireEvent.change(inputs[0]!, { target: { value: '1' } });
    expect(document.activeElement).not.toBe(inputs[1]);

    fireEvent.change(inputs[0]!, { target: { value: '12' } });
    expect(document.activeElement).toBe(inputs[1]);
  });

  it('does not advance while decimals are allowed', () => {
    const { inputs } = setup({ allowDecimal: true });

    fireEvent.change(inputs[0]!, { target: { value: '5' } });
    expect(document.activeElement).not.toBe(inputs[1]);
  });

  it('does not advance past the last field', () => {
    const { inputs } = setup({ count: 1 });
    fireEvent.change(inputs[0]!, { target: { value: '7' } });
    expect(inputs[0]!.value).toBe('7');
  });

  it('renders the fields left-to-right so the first item is leftmost', () => {
    const { inputs } = setup();
    const row = inputs[0]!.closest('[dir="ltr"]');
    expect(row).toBeTruthy();
  });

  it('can disable auto advance explicitly', () => {
    const { inputs } = setup({ autoAdvance: false });
    fireEvent.change(inputs[0]!, { target: { value: '9' } });
    expect(document.activeElement).not.toBe(inputs[1]);
  });
});
