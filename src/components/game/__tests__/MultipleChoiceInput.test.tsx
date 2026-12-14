import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import MultipleChoiceInput from '../inputs/MultipleChoiceInput';

const options = [12, 18, 21, 27];

describe('MultipleChoiceInput — keyboard', () => {
  it('selects an option with number keys and submits the numeric value', () => {
    const onSubmit = vi.fn();
    render(
      <MultipleChoiceInput
        options={options}
        onSubmit={onSubmit}
        onSkip={vi.fn()}
      />,
    );

    fireEvent.keyDown(window, { key: '2' });

    const radios = screen.getAllByRole('radio');
    expect(radios[1]?.getAttribute('aria-checked')).toBe('true');
    expect(radios[0]?.getAttribute('aria-checked')).toBe('false');

    fireEvent.click(screen.getByRole('button', { name: 'تایید' }));
    expect(onSubmit).toHaveBeenCalledWith(18);
  });

  it('warns when confirming without a selection', () => {
    const onSubmit = vi.fn();
    render(
      <MultipleChoiceInput
        options={options}
        onSubmit={onSubmit}
        onSkip={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'تایید' }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole('alert').textContent).toMatch(/یک گزینه انتخاب کنید/);
  });

  it('ignores number keys while disabled', () => {
    render(
      <MultipleChoiceInput
        options={options}
        onSubmit={vi.fn()}
        onSkip={vi.fn()}
        disabled
      />,
    );

    fireEvent.keyDown(window, { key: '1' });
    const radios = screen.getAllByRole('radio');
    expect(radios.every((radio) => radio.getAttribute('aria-checked') === 'false')).toBe(
      true,
    );
  });

  it('ignores number keys while a modal is open', () => {
    const modal = document.createElement('div');
    modal.setAttribute('data-orb-modal', 'true');
    document.body.appendChild(modal);

    render(
      <MultipleChoiceInput
        options={options}
        onSubmit={vi.fn()}
        onSkip={vi.fn()}
      />,
    );

    fireEvent.keyDown(window, { key: '3' });
    const radios = screen.getAllByRole('radio');
    expect(radios.every((radio) => radio.getAttribute('aria-checked') === 'false')).toBe(
      true,
    );

    modal.remove();
  });

  it('accepts Persian digit shortcuts', () => {
    render(
      <MultipleChoiceInput
        options={options}
        onSubmit={vi.fn()}
        onSkip={vi.fn()}
      />,
    );

    fireEvent.keyDown(window, { key: '۳' });
    const radios = screen.getAllByRole('radio');
    expect(radios[2]?.getAttribute('aria-checked')).toBe('true');
  });

  it('exposes key shortcuts for accessibility', () => {
    render(
      <MultipleChoiceInput
        options={options}
        onSubmit={vi.fn()}
        onSkip={vi.fn()}
      />,
    );
    const radios = screen.getAllByRole('radio');
    expect(radios[0]?.getAttribute('aria-keyshortcuts')).toBe('1');
    expect(radios[3]?.getAttribute('aria-keyshortcuts')).toBe('4');
  });
});
