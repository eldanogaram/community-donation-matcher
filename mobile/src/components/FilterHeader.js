import { ScrollView, View } from 'react-native';
import { Chip, IconButton, Surface, Text, TextInput } from 'react-native-paper';

function FilterRow({ title, options, value, onSelect }) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text variant="labelMedium" style={{ marginBottom: 7 }}>{title}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
      >
        {options.map((option) => (
          <Chip
            key={String(option.value)}
            selected={value === option.value}
            onPress={() => onSelect(option.value)}
            style={{ marginRight: 8 }}
          >
            {option.label}
          </Chip>
        ))}
      </ScrollView>
    </View>
  );
}

export default function FilterHeader({
  filters = {},
  onFilterChange,
  onRefreshLocation,
}) {
  const searchValue = typeof filters.q === 'string' ? filters.q : '';
  const categoryValue = filters.category ?? 'all';
  const urgencyValue = filters.urgency ?? 'all';
  const radiusValue = Number(filters.radiusKm ?? 10);

  function applyFilter(patch) {
    onFilterChange?.({ ...filters, ...patch });
  }

  return (
    <Surface style={{ paddingHorizontal: 16, paddingVertical: 14 }}>
          <TextInput
            mode="outlined"
            accessibilityLabel="Search donation items"
            placeholder="Search items, e.g. rice or coat"
            returnKeyType="search"
            value={searchValue}
            onChangeText={(q) => applyFilter({ q })}
            right={searchValue.length > 0 ? (
              <TextInput.Icon
                icon="close"
                accessibilityLabel="Clear search"
                onPress={() => applyFilter({ q: '' })}
              />
            ) : null}
          />
        {onRefreshLocation && (
          <IconButton
            icon="crosshairs-gps"
            accessibilityLabel="Refresh location"
            onPress={onRefreshLocation}
          />
        )}

      <FilterRow
        title="Category"
        value={categoryValue}
        onSelect={(category) => applyFilter({ category })}
        options={[
          { label: 'All', value: 'all' },
          { label: 'Food', value: 'food' },
          { label: 'Clothing', value: 'clothing' },
          { label: 'Hygiene', value: 'hygiene' },
          { label: 'Medical', value: 'medical' },
        ]}
      />

      <FilterRow
        title="Urgency"
        value={urgencyValue}
        onSelect={(urgency) => applyFilter({ urgency })}
        options={[
          { label: 'All', value: 'all' },
          { label: 'Critical', value: 'critical' },
          { label: 'High', value: 'high' },
          { label: 'Medium', value: 'medium' },
          { label: 'Low', value: 'low' },
        ]}
      />

      <FilterRow
        title="Radius"
        value={radiusValue}
        onSelect={(radiusKm) => applyFilter({ radiusKm })}
        options={[2, 5, 10, 25].map((radiusKm) => ({
          label: `${radiusKm} km`,
          value: radiusKm,
        }))}
      />
    </Surface>
  );
}