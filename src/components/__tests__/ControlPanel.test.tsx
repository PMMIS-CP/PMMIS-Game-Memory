import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import ControlPanel from '../ControlPanel';
import { DEFAULT_ORB_SETTINGS } from '../orb/orbSettings';

const baseProps = {
  settings: DEFAULT_ORB_SETTINGS,
  onChange: vi.fn(),
  onReset: vi.fn(),
  onOpenChange: vi.fn(),
  onEnableRequest: vi.fn(),
};

describe('ControlPanel — developer gating', () => {
  it('keeps the trigger visible but disabled when developer mode is off', () => {
    render(
      <ControlPanel
        {...baseProps}
        open={false}
        enabled={false}
      />,
    );

    const button = screen.getByRole('button', {
      name: /نیازمند فعال‌سازی حالت توسعه/,
    });
    expect(button.hasAttribute('aria-disabled')).toBe(false);
    expect(button.getAttribute('title')).toMatch(/حالت توسعه غیرفعال/);
    fireEvent.click(button);
    expect(screen.queryByRole('dialog', { name: 'تنظیمات پیشرفته‌ی اورب' })).toBeNull();
  });

  it('offers a path to settings from the disabled prompt', () => {
    const onEnableRequest = vi.fn();
    render(
      <ControlPanel
        {...baseProps}
        onEnableRequest={onEnableRequest}
        open={false}
        enabled={false}
      />,
    );

    fireEvent.click(
      screen.getByRole('button', { name: /نیازمند فعال‌سازی حالت توسعه/ }),
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog.textContent).toMatch(/حالت توسعه غیرفعال است/);

    fireEvent.click(screen.getByRole('button', { name: 'رفتن به تنظیمات' }));
    expect(onEnableRequest).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('opens the panel when enabled', () => {
    const onOpenChange = vi.fn();
    render(
      <ControlPanel
        {...baseProps}
        onOpenChange={onOpenChange}
        open={false}
        enabled
      />,
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'باز کردن تنظیمات اورب' }),
    );
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it('renders tabs, switches and sliders when open', () => {
    render(<ControlPanel {...baseProps} open enabled />);

    expect(
      screen.getByRole('dialog', { name: 'تنظیمات پیشرفته‌ی اورب' }),
    ).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'کره' }).getAttribute('aria-selected')).toBe(
      'true',
    );
    expect(screen.getByRole('switch', { name: 'تم تاریک' })).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: 'ذرات' }));
    expect(screen.getByLabelText('خطوط جریان')).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: 'تعامل' }));
    expect(screen.getByRole('switch', { name: 'تعامل با موس' })).toBeTruthy();
  });

  it('emits changes for toggles and sliders', () => {
    const onChange = vi.fn();
    render(
      <ControlPanel {...baseProps} onChange={onChange} open enabled />,
    );

    fireEvent.click(screen.getByRole('switch', { name: 'تم تاریک' }));
    expect(onChange).toHaveBeenCalledWith({
      ...DEFAULT_ORB_SETTINGS,
      dark: !DEFAULT_ORB_SETTINGS.dark,
    });

    const slider = screen.getByLabelText('شعاع کره') as HTMLInputElement;
    fireEvent.change(slider, { target: { value: '220' } });
    expect(onChange).toHaveBeenCalledWith({
      ...DEFAULT_ORB_SETTINGS,
      orbRadiusPx: 220,
    });
  });

  it('calls onReset from the panel header', () => {
    const onReset = vi.fn();
    render(<ControlPanel {...baseProps} onReset={onReset} open enabled />);
    fireEvent.click(screen.getByRole('button', { name: /بازنشانی/ }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });
});
