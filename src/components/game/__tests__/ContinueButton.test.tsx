import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ContinueButton from '../ContinueButton';

describe('ContinueButton', () => {
  it('calls onContinue on click', () => {
    const onContinue = vi.fn();
    render(<ContinueButton onContinue={onContinue} />);
    fireEvent.click(screen.getByText('ادامه'));
    expect(onContinue).toHaveBeenCalledTimes(1);
  });

  it('calls onContinue on Enter when focused', () => {
    const onContinue = vi.fn();
    render(<ContinueButton onContinue={onContinue} autoFocus />);
    const button = screen.getByText('ادامه');
    fireEvent.keyDown(button, { key: 'Enter' });
    expect(onContinue).toHaveBeenCalledTimes(1);
  });

  it('does NOT fire on Enter when focus is elsewhere', () => {
    const onContinue = vi.fn();
    render(<ContinueButton onContinue={onContinue} autoFocus={false} />);
    fireEvent.keyDown(document.body, { key: 'Enter' });
    expect(onContinue).not.toHaveBeenCalled();
  });

  it('does not fire when disabled on click', () => {
    const onContinue = vi.fn();
    render(<ContinueButton onContinue={onContinue} disabled />);
    fireEvent.click(screen.getByText('ادامه'));
    expect(onContinue).not.toHaveBeenCalled();
  });

  it('does not fire when disabled on Enter', () => {
    const onContinue = vi.fn();
    render(<ContinueButton onContinue={onContinue} disabled autoFocus />);
    fireEvent.keyDown(screen.getByText('ادامه'), { key: 'Enter' });
    expect(onContinue).not.toHaveBeenCalled();
  });

  it('uses a custom label when provided', () => {
    render(<ContinueButton onContinue={vi.fn()} label="بعدی" />);
    expect(screen.getByText('بعدی')).toBeTruthy();
  });

  it('does NOT fire on other keys', () => {
    const onContinue = vi.fn();
    render(<ContinueButton onContinue={onContinue} autoFocus />);
    fireEvent.keyDown(screen.getByText('ادامه'), { key: 'a' });
    fireEvent.keyDown(screen.getByText('ادامه'), { key: 'Escape' });
    expect(onContinue).not.toHaveBeenCalled();
  });

  it('ignores Enter during IME composition', () => {
    const onContinue = vi.fn();
    render(<ContinueButton onContinue={onContinue} autoFocus />);
    fireEvent.keyDown(screen.getByText('ادامه'), {
      key: 'Enter',
      isComposing: true,
    });
    expect(onContinue).not.toHaveBeenCalled();
  });
});