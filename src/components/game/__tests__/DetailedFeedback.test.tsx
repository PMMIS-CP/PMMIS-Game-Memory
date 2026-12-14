import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import DetailedFeedback from '../DetailedFeedback';

describe('DetailedFeedback — accessibility', () => {
  it('exposes a list with one item per answer and per-item labels', () => {
    render(<DetailedFeedback userAnswer={[3, 5, 1]} correctAnswer={[3, 7, 1]} />);

    const list = screen.getByRole('list', { name: 'جزئیات پاسخ هر عدد' });
    expect(list).toBeTruthy();
    expect(list.getAttribute('dir')).toBe('ltr');
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(3);

    expect(items[0]?.getAttribute('aria-label')).toMatch(/آیتم ۱: درست/);
    expect(items[1]?.getAttribute('aria-label')).toMatch(
      /آیتم ۲: غلط، پاسخ شما 5، پاسخ درست 7/,
    );
    expect(items[2]?.getAttribute('aria-label')).toMatch(/درست/);
  });

  it('uses an empty-state label for unanswered items', () => {
    render(
      <DetailedFeedback
        userAnswer={[3, null] as unknown as number[]}
        correctAnswer={[3, 7]}
      />,
    );
    const items = screen.getAllByRole('listitem');
    expect(items[1]?.getAttribute('aria-label')).toMatch(/خالی/);
  });

  it('keeps the correct answer visible for wrong items', () => {
    render(<DetailedFeedback userAnswer={[4]} correctAnswer={[7]} />);
    expect(screen.getByTitle('جواب درست')).toBeTruthy();
  });

  it('shows all expected items as empty when no answer was submitted', () => {
    render(<DetailedFeedback userAnswer={null} correctAnswer={[3, 7]} />);
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items.every((item) => /خالی/.test(item.getAttribute('aria-label') ?? ''))).toBe(
      true,
    );
  });
});
