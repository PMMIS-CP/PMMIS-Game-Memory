import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import OrbDevPanel from '../orbDevPanel';
import type { GameOrbRef } from '../../../game/effects/types';

const orbRef = { current: null as GameOrbRef | null };

describe('OrbDevPanel — developer gating', () => {
  it('keeps a disabled launcher visible and explains how to enable it', () => {
    const onEnableRequest = vi.fn();
    render(
      <OrbDevPanel
        orbRef={orbRef}
        enabled={false}
        onEnableRequest={onEnableRequest}
      />,
    );

    expect(screen.queryByText('اورب — پنل تست')).toBeNull();

    fireEvent.click(
      screen.getByRole('button', {
        name: /پنل توسعه — نیازمند فعال‌سازی حالت توسعه/,
      }),
    );

    expect(screen.getByRole('dialog').textContent).toMatch(
      /پنل توسعه غیرفعال است/,
    );

    fireEvent.click(screen.getByRole('button', { name: 'رفتن به تنظیمات' }));
    expect(onEnableRequest).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('opens the event panel when enabled', () => {
    render(
      <OrbDevPanel orbRef={orbRef} enabled onEnableRequest={vi.fn()} />,
    );

    fireEvent.click(
      screen.getByRole('button', {
        name: 'باز کردن پنل تست رویدادهای اورب',
      }),
    );

    expect(screen.getByText('اورب — پنل تست')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'نمایش آیتم' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'پاسخ درست' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'معکوس' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'ریست' })).toBeTruthy();
  });

  it('closes the panel from its header', () => {
    render(
      <OrbDevPanel orbRef={orbRef} enabled onEnableRequest={vi.fn()} />,
    );

    const toggle = screen.getByRole('button', {
      name: 'باز کردن پنل تست رویدادهای اورب',
    });
    fireEvent.click(toggle);
    fireEvent.click(screen.getByRole('button', { name: 'بستن پنل تست' }));

    expect(screen.queryByText('اورب — پنل تست')).toBeNull();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });
});
