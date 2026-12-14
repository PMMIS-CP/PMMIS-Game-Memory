import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import SkipButton from '../SkipButton';

describe('SkipButton — Escape handling', () => {
  it('skips on Escape when nothing is open', () => {
    const onSkip = vi.fn();
    render(<SkipButton onSkip={onSkip} />);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onSkip).toHaveBeenCalledTimes(1);
  });

  it('ignores Escape while a modal is open', () => {
    const onSkip = vi.fn();
    render(<SkipButton onSkip={onSkip} />);

    const modal = document.createElement('div');
    modal.setAttribute('data-orb-modal', 'true');
    document.body.appendChild(modal);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onSkip).not.toHaveBeenCalled();

    modal.remove();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onSkip).toHaveBeenCalledTimes(1);
  });

  it('does not register the global shortcut when disabled', () => {
    const onSkip = vi.fn();
    render(<SkipButton onSkip={onSkip} registerKeyboard={false} />);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onSkip).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /رد کردن سؤال/ }));
    expect(onSkip).toHaveBeenCalledTimes(1);
  });
});
