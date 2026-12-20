import { TestBed } from '@angular/core/testing';
import { DARK_CLASS, THEME_STORAGE_KEY, ThemeService } from './theme.service';

type Listener = (event: { matches: boolean }) => void;

function stubSystemTheme(initialDark: boolean) {
  const listeners: Listener[] = [];
  const mql = {
    matches: initialDark,
    addEventListener: (_: string, cb: Listener) => listeners.push(cb),
    removeEventListener: () => undefined,
  };
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: () => mql,
  });
  return {
    emit: (matches: boolean) => listeners.forEach((cb) => cb({ matches })),
  };
}

function createService(): ThemeService {
  const service = TestBed.inject(ThemeService);
  TestBed.tick();
  return service;
}

describe('ThemeService', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove(DARK_CLASS);
  });

  it('defaults to the system preference when nothing is stored', () => {
    stubSystemTheme(false);
    const service = createService();
    expect(service.preference()).toBe('system');
    expect(service.isDark()).toBe(false);
    expect(document.documentElement.classList.contains(DARK_CLASS)).toBe(false);
  });

  it('follows a dark system theme and reacts to system changes while on "system"', () => {
    const system = stubSystemTheme(true);
    const service = createService();
    expect(document.documentElement.classList.contains(DARK_CLASS)).toBe(true);

    system.emit(false);
    TestBed.tick();
    expect(service.isDark()).toBe(false);
    expect(document.documentElement.classList.contains(DARK_CLASS)).toBe(false);
  });

  it('an explicit preference overrides the system theme and is persisted', () => {
    stubSystemTheme(true);
    const service = createService();

    service.setPreference('light');
    TestBed.tick();
    expect(service.isDark()).toBe(false);
    expect(document.documentElement.classList.contains(DARK_CLASS)).toBe(false);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');

    service.setPreference('dark');
    TestBed.tick();
    expect(document.documentElement.classList.contains(DARK_CLASS)).toBe(true);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
  });

  it('restores a stored preference and ignores invalid stored values', () => {
    stubSystemTheme(false);
    window.localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    expect(createService().preference()).toBe('dark');

    TestBed.resetTestingModule();
    window.localStorage.setItem(THEME_STORAGE_KEY, 'neon');
    expect(createService().preference()).toBe('system');
  });
});
