import { Appearance } from 'react-native';

import { secureStorage } from '@/core/storage';

import { useThemeStore } from './themeStore';

jest.mock('@/core/storage', () => ({
  secureStorage: { get: jest.fn(), set: jest.fn(), remove: jest.fn() },
}));

const get = secureStorage.get as jest.Mock;
const set = secureStorage.set as jest.Mock;

describe('themeStore', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(Appearance, 'setColorScheme').mockImplementation(() => {});
    useThemeStore.setState({ preference: 'system', ready: false });
  });

  it('applies and keeps the saved choice at startup', async () => {
    get.mockResolvedValue('dark');
    await useThemeStore.getState().restore();
    expect(Appearance.setColorScheme).toHaveBeenCalledWith('dark');
    expect(useThemeStore.getState()).toMatchObject({ preference: 'dark', ready: true });
  });

  it('follows the system when nothing valid is saved', async () => {
    get.mockResolvedValue('purple');
    await useThemeStore.getState().restore();
    expect(Appearance.setColorScheme).toHaveBeenCalledWith('unspecified');
    expect(useThemeStore.getState().preference).toBe('system');
  });

  it('applies and saves a new choice', async () => {
    await useThemeStore.getState().setPreference('light');
    expect(Appearance.setColorScheme).toHaveBeenCalledWith('light');
    expect(set).toHaveBeenCalledWith('theme_preference', 'light');
  });
});
