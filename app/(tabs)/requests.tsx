import { router } from 'expo-router';
import { ActivityIndicator, FlatList, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TabListEmptyCard, TabListScreenHeader, listTabScreenStyles } from '../../src/components/layout';
import { RequestListCard } from '../../src/components/requests';
import { useWashRequests } from '../../src/hooks/useWashRequests';
import type { WashRequestRecord } from '../../src/types/washRequest';
import { colors, spacing } from '../../src/theme';

export default function RequestsScreen() {
  const { requests, isEmpty, isLoading } = useWashRequests();

  const goCreate = () => {
    router.push('/request/create');
  };

  return (
    <SafeAreaView style={listTabScreenStyles.safe} edges={['bottom', 'left', 'right']}>
      <TabListScreenHeader
        title="Requests"
        subtitle="Track washes from booking to completion."
        onAddPress={goCreate}
        addAccessibilityLabel="New wash request"
      />

      {isLoading ? (
        <View style={{ paddingTop: spacing.xl, alignItems: 'center' }}>
          <ActivityIndicator color={colors.primary} accessibilityLabel="Loading requests" />
        </View>
      ) : isEmpty ? (
        <TabListEmptyCard
          icon="calendar-outline"
          title="No requests yet"
          body="Pick your vehicle, time, and any add-ons — we’ll keep status updates here."
          ctaLabel="Create request"
          onCtaPress={goCreate}
        />
      ) : (
        <FlatList<WashRequestRecord>
          data={requests}
          keyExtractor={(item) => item.id}
          contentContainerStyle={listTabScreenStyles.listContent}
          renderItem={({ item }) => (
            <RequestListCard
              request={item}
              onPress={() =>
                router.push({ pathname: '/request/details', params: { id: item.id } })
              }
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}
