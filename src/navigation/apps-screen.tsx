import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';

import { useAuthStore } from '@/core/auth';
import { useColors } from '@/shared/theme/use-colors';
import { EmptyState, ListGroup, ListRow, Screen, TextField, useBottomNavInset } from '@/shared/ui';

import { TabHeader } from './tab-header';
import { useAvailableModules } from './use-available-modules';

export function AppsScreen() {
  const colors = useColors();
  const modules = useAvailableModules();
  const bottomInset = useBottomNavInset();
  const [query, setQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // Pulling down reloads the permissions, so an app granted on the web appears without a restart.
  const refresh = async () => {
    setRefreshing(true);
    await useAuthStore.getState().refreshSession({ force: true });
    setRefreshing(false);
  };

  const needle = query.trim().toLowerCase();
  const matches = modules.filter(
    (manifest) =>
      manifest.title.toLowerCase().includes(needle) ||
      manifest.description.toLowerCase().includes(needle),
  );

  return (
    <Screen>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} />
        }
        contentContainerClassName="grow gap-4"
        contentContainerStyle={{ paddingBottom: bottomInset }}>
        <TabHeader title="Apps">
          <TextField
            icon="search"
            placeholder="Search apps"
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </TabHeader>
        {modules.length === 0 ? (
          <EmptyState
            icon="grid"
            title="No apps yet"
            description="Your account has no access to any app."
          />
        ) : matches.length === 0 ? (
          <EmptyState icon="search" title="No apps found" description="Try a different name." />
        ) : (
          <View className="px-5">
            <ListGroup>
              {matches.map((manifest) => (
                <ListRow
                  key={manifest.id}
                  icon={manifest.icon ?? 'box'}
                  label={manifest.title}
                  onPress={() => router.push(manifest.route as Href)}
                />
              ))}
            </ListGroup>
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}
