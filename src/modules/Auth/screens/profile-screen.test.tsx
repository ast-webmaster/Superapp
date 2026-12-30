import { render, screen, userEvent } from '@testing-library/react-native';

import { useAuthStore } from '@/core/auth';
import { useThemeStore } from '@/core/theme';
import { ConfirmProvider } from '@/shared/ui';

import { ProfileScreen } from './profile-screen';

jest.mock('@/core/config', () => ({ env: { apiUrl: 'https://example.test/api' } }));

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ router: { push: (href: string) => mockPush(href) } }));

const signOut = jest.fn();
const setPreference = jest.fn();

beforeEach(() => {
  mockPush.mockReset();
  signOut.mockReset().mockResolvedValue(undefined);
  setPreference.mockReset().mockResolvedValue(undefined);
  useThemeStore.setState({ preference: 'system', setPreference });
  useAuthStore.setState({
    status: 'authenticated',
    user: {
      id: 1,
      name: 'Diana Larussa',
      email: 'diana@example.test',
      profile_photo_path: null,
      profile_photo_url: 'https://placeholder.test/dl.png',
    },
    roles: ['Sales', 'Admin'],
    signOut,
  });
});

describe('ProfileScreen', () => {
  it('shows the name with the first role and how many more, and the initials without a photo', async () => {
    await render(
      <ConfirmProvider>
        <ProfileScreen />
      </ConfirmProvider>,
    );

    expect(screen.getByRole('heading', { name: 'Diana Larussa' })).toBeOnTheScreen();
    expect(screen.getByText('Sales +1')).toBeOnTheScreen();
    expect(screen.getByText('DL')).toBeOnTheScreen();
  });

  it('opens edit profile from the avatar and from the list, and change password from the list', async () => {
    await render(
      <ConfirmProvider>
        <ProfileScreen />
      </ConfirmProvider>,
    );

    const editButtons = screen.getAllByRole('button', { name: 'Edit profile' });
    expect(editButtons).toHaveLength(2);
    for (const button of editButtons) await userEvent.press(button);
    await userEvent.press(screen.getByRole('button', { name: 'Change password' }));

    expect(mockPush.mock.calls.map(([href]) => href)).toEqual([
      '/edit-profile',
      '/edit-profile',
      '/change-password',
    ]);
  });

  it('signs out only after the user confirms', async () => {
    await render(
      <ConfirmProvider>
        <ProfileScreen />
      </ConfirmProvider>,
    );

    await userEvent.press(screen.getByRole('button', { name: 'Sign out' }));
    expect(signOut).not.toHaveBeenCalled();

    // The confirm sheet comes after the trigger button.
    await userEvent.press(screen.getAllByRole('button', { name: 'Sign out' }).at(-1)!);
    expect(signOut).toHaveBeenCalledTimes(1);
  });

  it('shows the saved theme and saves a new choice', async () => {
    await render(
      <ConfirmProvider>
        <ProfileScreen />
      </ConfirmProvider>,
    );

    expect(screen.getByRole('radio', { name: 'System' })).toBeChecked();
    await userEvent.press(screen.getByRole('radio', { name: 'Dark' }));
    expect(setPreference).toHaveBeenCalledWith('dark');
  });
});
