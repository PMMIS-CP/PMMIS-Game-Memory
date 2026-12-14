import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import MainMenuScreen from '../MainMenuScreen';

describe('MainMenuScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the main title', () => {
    render(
      <MainMenuScreen onPlay={vi.fn()} onOpenSettings={vi.fn()} />,
    );
    expect(screen.getByText('بازی حافظه')).toBeTruthy();
  });

  it('calls onPlay when "شروع راند" is clicked', () => {
    const onPlay = vi.fn();
    render(<MainMenuScreen onPlay={onPlay} onOpenSettings={vi.fn()} />);
    fireEvent.click(screen.getByText('شروع راند'));
    expect(onPlay).toHaveBeenCalledTimes(1);
  });

  it('calls onOpenSettings when "تنظیمات" is clicked', () => {
    const onOpenSettings = vi.fn();
    render(
      <MainMenuScreen onPlay={vi.fn()} onOpenSettings={onOpenSettings} />,
    );
    fireEvent.click(screen.getByText('تنظیمات'));
    expect(onOpenSettings).toHaveBeenCalledTimes(1);
  });

  it('opens the help modal when "راهنما" is clicked', () => {
    render(<MainMenuScreen onPlay={vi.fn()} onOpenSettings={vi.fn()} />);
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(screen.getByText('راهنما'));
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  it('the modal has proper accessibility attributes', () => {
    render(<MainMenuScreen onPlay={vi.fn()} onOpenSettings={vi.fn()} />);
    fireEvent.click(screen.getByText('راهنما'));
    const dialog = screen.getByRole('dialog');
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.getAttribute('aria-labelledby')).toBeTruthy();
  });

  it('closes the modal when Esc is pressed', () => {
    render(<MainMenuScreen onPlay={vi.fn()} onOpenSettings={vi.fn()} />);
    fireEvent.click(screen.getByText('راهنما'));
    expect(screen.queryByRole('dialog')).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('closes the modal when clicking the backdrop (not the panel)', () => {
    render(<MainMenuScreen onPlay={vi.fn()} onOpenSettings={vi.fn()} />);
    fireEvent.click(screen.getByText('راهنما'));
    const dialog = screen.getByRole('dialog');
    const backdrop = dialog.parentElement!;
    fireEvent.mouseDown(dialog);
    expect(screen.queryByRole('dialog')).toBeTruthy();
    fireEvent.mouseDown(backdrop);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('closes the modal when "متوجه شدم" is clicked', () => {
    render(<MainMenuScreen onPlay={vi.fn()} onOpenSettings={vi.fn()} />);
    fireEvent.click(screen.getByText('راهنما'));
    fireEvent.click(screen.getByText('متوجه شدم'));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('focuses the confirm button when the modal opens', async () => {
    render(<MainMenuScreen onPlay={vi.fn()} onOpenSettings={vi.fn()} />);
    fireEvent.click(screen.getByText('راهنما'));
    await waitFor(() => {
      const confirmButton = screen.getByText('متوجه شدم');
      expect(document.activeElement).toBe(confirmButton);
    });
  });

  it('documents keyboard shortcuts and Persian/Arabic digit support in the help modal', () => {
    render(<MainMenuScreen onPlay={vi.fn()} onOpenSettings={vi.fn()} />);
    fireEvent.click(screen.getByText('راهنما'));
    expect(screen.getByText(/کلیدهای میان‌بر/)).toBeTruthy();
    expect(screen.getByText(/ارقام فارسی، عربی و لاتین/)).toBeTruthy();
  });

  it('does NOT render the modal by default', () => {
    render(<MainMenuScreen onPlay={vi.fn()} onOpenSettings={vi.fn()} />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});