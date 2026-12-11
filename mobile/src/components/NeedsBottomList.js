import { FlatList, View } from 'react-native';
import { ActivityIndicator, Button, Card, Chip, ProgressBar, Text, useTheme } from 'react-native-paper';

function NeedCard({ item, selected, onFocusShelter }) {
  const theme = useTheme();
  const urgency = ['critical', 'high', 'medium', 'low'].includes(item.urgency)
    ? item.urgency
    : 'low';
  const quantityNeeded = Number(item.quantity_needed);
  const quantityFulfilled = Number(item.quantity_fulfilled);
  const safeQuantityNeeded = Number.isFinite(quantityNeeded) ? quantityNeeded : 0;
  const safeQuantityFulfilled = Number.isFinite(quantityFulfilled) ? quantityFulfilled : 0;
  const progress =
    safeQuantityNeeded > 0
      ? Math.min(1, Math.max(0, safeQuantityFulfilled / safeQuantityNeeded))
      : 0;
  const distanceKm = Number(item.distance_km);
  const distanceLabel = Number.isFinite(distanceKm) ? distanceKm.toFixed(1) : '—';

  return (
    <Card
      mode="outlined"
      accessibilityLabel={`Focus ${item.shelter_name || 'shelter'} on map`}
      accessibilityState={{ selected }}
      onPress={() => onFocusShelter?.(item.shelter_id)}
      style={selected ? { borderColor: theme.colors.primary, borderWidth: 2 } : undefined}
    >
      <Card.Content>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <Text variant="titleMedium" numberOfLines={2} style={{ flex: 1, marginRight: 10 }}>
            {item.item_name}
          </Text>
          <Chip>{urgency}</Chip>
        </View>

        <Text variant="bodyMedium" numberOfLines={1} style={{ marginTop: 7 }}>
          {item.shelter_name}
        </Text>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
          <Text variant="bodySmall">{item.category}</Text>
          <Text variant="bodySmall">{distanceLabel} km</Text>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 }}>
          <Text variant="bodySmall">Donation progress</Text>
          <Text variant="labelMedium">{safeQuantityFulfilled} / {safeQuantityNeeded}</Text>
        </View>
        <ProgressBar
          progress={progress}
          color={theme.colors.primary}
          accessibilityLabel={`Donation progress: ${safeQuantityFulfilled} of ${safeQuantityNeeded}`}
          style={{ marginTop: 6 }}
        />
      </Card.Content>

      <Card.Actions>
        <Button icon="crosshairs-gps" onPress={() => onFocusShelter?.(item.shelter_id)}>
          Focus on map
        </Button>
      </Card.Actions>
    </Card>
  );
}

function ListSeparator() {
  return <View style={{ marginTop: 10 }} />;
}

function LoadingState() {
  return (
    <View style={{ alignItems: 'center', paddingVertical: 28 }}>
      <ActivityIndicator size="small" />
      <Text variant="titleSmall" style={{ marginTop: 8 }}>Finding donation needs...</Text>
    </View>
  );
}

function EmptyState() {
  return (
    <View style={{ alignItems: 'center', paddingVertical: 28 }}>
      <Text variant="titleSmall" style={{ marginTop: 8 }}>No donation needs found</Text>
      <Text variant="bodyMedium" style={{ marginTop: 5, textAlign: 'center' }}>
        Try changing your filters or increasing the radius.
      </Text>
    </View>
  );
}

export default function NeedsBottomList({
  results = [],
  selectedShelterId,
  loading = false,
  onFocusShelter,
}) {
  const needs = Array.isArray(results) ? results : [];

  return (
    <FlatList
      data={needs}
      extraData={selectedShelterId}
      keyExtractor={(item, index) => String(item.need_id ?? item.id ?? index)}
      ListEmptyComponent={loading ? <LoadingState /> : <EmptyState />}
      ItemSeparatorComponent={ListSeparator}
      contentContainerStyle={needs.length === 0
        ? { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24 }
        : { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 18 }}
      renderItem={({ item }) => (
        <NeedCard
          item={item}
          selected={
            selectedShelterId != null &&
            String(item.shelter_id) === String(selectedShelterId)
          }
          onFocusShelter={onFocusShelter}
        />
      )}
      style={{ flex: 1 }}
    />
  );
}