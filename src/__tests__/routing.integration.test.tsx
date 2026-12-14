import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useScreenRouter } from '../routing/useScreenRouter';

describe('Screen router integration', () => {
  it('starts at menu by default', () => {
    const { result } = renderHook(() => useScreenRouter());
    expect(result.current.screen).toBe('menu');
  });

  it('menu → settings → back returns to menu', () => {
    const { result } = renderHook(() => useScreenRouter());

    act(() => result.current.navigate('settings'));
    expect(result.current.screen).toBe('settings');

    act(() => result.current.back());
    expect(result.current.screen).toBe('menu');
  });

  it('menu → settings → game → summary makes summary terminal', () => {
    const { result } = renderHook(() => useScreenRouter());

    act(() => result.current.navigate('settings'));
    act(() => result.current.navigate('game'));
    act(() => result.current.navigate('summary'));

    expect(result.current.screen).toBe('summary');
    act(() => result.current.back());
    expect(result.current.screen).toBe('menu');
  });

  it('summary → settings resets history (back goes to menu)', () => {
    const { result } = renderHook(() => useScreenRouter());

    act(() => result.current.navigate('game'));
    act(() => result.current.navigate('summary'));
    act(() => result.current.navigate('settings'));

    expect(result.current.screen).toBe('settings');

    act(() => result.current.back());
    expect(result.current.screen).toBe('menu');
  });

  it('summary → menu resets history', () => {
    const { result } = renderHook(() => useScreenRouter());

    act(() => result.current.navigate('game'));
    act(() => result.current.navigate('summary'));
    act(() => result.current.navigate('menu'));

    expect(result.current.screen).toBe('menu');
    act(() => result.current.back());
    expect(result.current.screen).toBe('menu');
  });

  it('navigating to the same screen does not duplicate history', () => {
    const { result } = renderHook(() => useScreenRouter());

    act(() => result.current.navigate('settings'));
    act(() => result.current.navigate('settings'));
    act(() => result.current.back());

    expect(result.current.screen).toBe('menu');
  });

  it('back from initial menu is safe', () => {
    const { result } = renderHook(() => useScreenRouter());

    act(() => result.current.back());
    expect(result.current.screen).toBe('menu');
  });

  it('supports custom initial screen', () => {
    const { result } = renderHook(() => useScreenRouter('game'));
    expect(result.current.screen).toBe('game');

    act(() => result.current.back());
    expect(result.current.screen).toBe('menu');
  });
});