import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import HelpDialog from '../HelpDialog';
import { HELP_CATEGORIES, HELP_ITEM_COUNT } from '../../../content/help';

function renderDialog() {
  const onClose = vi.fn();
  render(<HelpDialog open onClose={onClose} />);
  return { onClose };
}

describe('HelpDialog', () => {
  it('renders the dialog with all categories', () => {
    renderDialog();
    expect(screen.getByRole('dialog')).toBeTruthy();
    for (const category of HELP_CATEGORIES) {
      expect(screen.getAllByText(category.title).length).toBeGreaterThan(0);
    }
  });

  it('reports the total answer count', () => {
    renderDialog();
    expect(
      screen.getByText(new RegExp(`${HELP_ITEM_COUNT} پاسخ`)),
    ).toBeTruthy();
  });

  it('expands an answer when its question is clicked', () => {
    renderDialog();
    const question = screen.getByRole('button', {
      name: /از کجا شروع کنم/,
    });
    expect(question.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(question);
    expect(question.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText(/راند کامل بازی می‌کنی/)).toBeTruthy();
  });

  it('filters answers through search and expands the matches', () => {
    renderDialog();
    const search = screen.getByLabelText('جست‌وجو در راهنما');
    fireEvent.change(search, { target: { value: 'اعشار' } });

    expect(screen.getByText(/نتیجه برای «اعشار»/)).toBeTruthy();
    expect(screen.getByText(/اعداد اعشاری/)).toBeTruthy();
    expect(screen.queryByText(/نمودار روند چرا خالیه/)).toBeNull();
  });

  it('shows an empty state for unknown terms and can reset', () => {
    renderDialog();
    const search = screen.getByLabelText('جست‌وجو در راهنما');
    fireEvent.change(search, { target: { value: 'زیگزاگ' } });

    expect(screen.getByText(/چیزی پیدا نشد/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'نمایش همه‌ی راهنما' }));
    expect(screen.getByText(new RegExp(`${HELP_ITEM_COUNT} پاسخ`))).toBeTruthy();
  });

  it('narrows results with a category chip', () => {
    renderDialog();
    fireEvent.click(screen.getByRole('button', { name: 'آمار و تاریخچه' }));
    expect(screen.getByText(/دقت چطور حساب می‌شه/)).toBeTruthy();
    expect(screen.queryByText(/از کجا شروع کنم/)).toBeNull();
  });

  it('closes through the footer button', () => {
    const { onClose } = renderDialog();
    fireEvent.click(screen.getByRole('button', { name: 'متوجه شدم' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
