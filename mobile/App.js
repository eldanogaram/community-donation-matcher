import { useEffect, useRef, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Provider as PaperProvider, SegmentedButtons, Surface, Text } from 'react-native-paper';
import { purpleTheme } from './src/theme/purpleTheme';
import api from './src/services/api';
import FilterHeader from './src/components/FilterHeader';
import ShelterMapView from './src/components/ShelterMapView';
import NeedsBottomList from './src/components/NeedsBottomList';
import ShelterManagerScreen from './src/screens/ShelterManagerScreen';
import { useUserLocation } from './src/hooks/useUserLocation';

const { searchNeeds } = api;

function ExploreScreen() {
  const { location, loading: locationLoading, error: locationError, refreshLocation } =
    useUserLocation();
  const [filters, setFilters] = useState({
    q: '',
    category: 'all',
    urgency: 'all',
    radiusKm: 10,
  });
  const [results, setResults] = useState([]);
  const [selectedShelterId, setSelectedShelterId] = useState(null);
  const [searchLoading, setSearchLoading] = useState(true);
  const [searchError, setSearchError] = useState(null);
  const searchRequestId = useRef(0);

  useEffect(() => {
    const requestId = ++searchRequestId.current;
    setSearchLoading(true);
    setSearchError(null);

    const timeoutId = setTimeout(async () => {
      try {
        const response = await searchNeeds({
          lat: location.latitude,
          lng: location.longitude,
          radiusKm: filters.radiusKm,
          category: filters.category === 'all' ? undefined : filters.category,
          urgency: filters.urgency === 'all' ? undefined : filters.urgency,
          q: filters.q.trim() || undefined,
        });

        if (requestId === searchRequestId.current) {
          const nextResults = Array.isArray(response.results) ? response.results : [];
          setResults(nextResults);
          setSelectedShelterId((currentId) =>
            currentId != null &&
            nextResults.some((item) => String(item.shelter_id) === String(currentId))
              ? currentId
              : null
          );
        }
      } catch (requestError) {
        if (requestId === searchRequestId.current) {
          setSearchError(
            requestError instanceof Error
              ? requestError.message
              : 'Unable to search donation needs.'
          );
        }
      } finally {
        if (requestId === searchRequestId.current) {
          setSearchLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timeoutId);
      if (requestId === searchRequestId.current) {
        searchRequestId.current += 1;
      }
    };
  }, [
    location.latitude,
    location.longitude,
    filters.q,
    filters.category,
    filters.urgency,
    filters.radiusKm,
  ]);

  return (
    <View style={{ flex: 1 }}>
      <FilterHeader
        filters={filters}
        onFilterChange={setFilters}
        onRefreshLocation={refreshLocation}
      />

      <View style={{ paddingHorizontal: 14, paddingTop: 8 }}>
        <View style={{ paddingHorizontal: 10, paddingVertical: 7 }}>
          <Text variant="labelMedium">
            {locationLoading ? 'Updating location' : 'Search center'} ·{' '}
            {location.latitude.toFixed(3)}, {location.longitude.toFixed(3)}
          </Text>
        </View>
        {locationError && (
          <View style={{ marginTop: 6, paddingHorizontal: 10, paddingVertical: 7 }}>
            <Text variant="bodySmall">{locationError}</Text>
          </View>
        )}
        {searchError && (
          <View style={{ marginTop: 6, paddingHorizontal: 10, paddingVertical: 7 }}>
            <Text variant="bodySmall">{searchError}</Text>
          </View>
        )}
      </View>

      <View style={{ flex: 1.1 }}>
        <ShelterMapView
          userLocation={location}
          radiusKm={filters.radiusKm}
          results={results}
          selectedShelterId={selectedShelterId}
          onSelectShelter={setSelectedShelterId}
        />
      </View>

      <View style={{ flex: 0.9 }}>
        <NeedsBottomList
          results={results}
          selectedShelterId={selectedShelterId}
          loading={searchLoading}
          onFocusShelter={setSelectedShelterId}
        />
      </View>
    </View>
  );
}

export default function App() {
  const [mode, setMode] = useState('Explore');

  return (
    <SafeAreaProvider>
      <PaperProvider theme={purpleTheme}>
        <SafeAreaView style={{ flex: 1 }}>
          <StatusBar style="dark" />
          <Surface style={{ padding: 14 }}>
            <Text variant="titleMedium">Community Donation Matcher</Text>
            <Text variant="bodySmall">Local aid, matched nearby</Text>
            <SegmentedButtons
              value={mode}
              onValueChange={setMode}
              buttons={[
                { value: 'Explore', label: 'Explore' },
                { value: 'Manage', label: 'Manage' },
              ]}
              style={{ marginTop: 8 }}
            />
          </Surface>
          <View style={mode === 'Explore' ? { flex: 1 } : { display: 'none' }}>
            <ExploreScreen />
          </View>
          <View style={mode === 'Manage' ? { flex: 1 } : { display: 'none' }}>
            <ShelterManagerScreen />
          </View>
        </SafeAreaView>
      </PaperProvider>
    </SafeAreaProvider>
  );
}

