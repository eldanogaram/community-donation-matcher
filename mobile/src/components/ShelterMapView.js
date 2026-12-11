import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Callout, Circle, Marker } from 'react-native-maps';

const DEFAULT_LOCATION = {
  latitude: 40.4169,
  longitude: -3.7035,
};

const URGENCY_RANK = {
  critical: 1,
  high: 2,
  medium: 3,
  low: 4,
};

const URGENCY_COLOR = {
  critical: '#C62828',
  high: '#EF6C00',
  medium: '#F9A825',
  low: '#1976D2',
};

function getCoordinate(location) {
  if (!location || location.latitude == null || location.longitude == null) {
    return null;
  }

  const latitude = Number(location.latitude);
  const longitude = Number(location.longitude);

  if (
    !Number.isFinite(latitude) ||
    latitude < -90 ||
    latitude > 90 ||
    !Number.isFinite(longitude) ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null;
  }

  return { latitude, longitude };
}

function normalizeLocation(location) {
  return getCoordinate(location) || DEFAULT_LOCATION;
}

function distanceBetweenKm(origin, destination) {
  const radians = (degrees) => (degrees * Math.PI) / 180;
  const latitudeDelta = radians(destination.latitude - origin.latitude);
  const longitudeDelta = radians(destination.longitude - origin.longitude);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(radians(origin.latitude)) *
      Math.cos(radians(destination.latitude)) *
      Math.sin(longitudeDelta / 2) ** 2;

  return 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, haversine)));
}

function groupResultsByShelter(results, userLocation) {
  const shelters = new Map();

  for (const result of Array.isArray(results) ? results : []) {
    if (!result || result.shelter_id == null) {
      continue;
    }

    const coordinate = getCoordinate({
      latitude: result.latitude,
      longitude: result.longitude,
    });
    if (!coordinate) {
      continue;
    }

    const shelterKey = String(result.shelter_id);
    let shelter = shelters.get(shelterKey);

    if (!shelter) {
      const reportedDistance = Number(result.distance_km);
      shelter = {
        shelterId: result.shelter_id,
        name: result.shelter_name || result.name || 'Shelter',
        coordinate,
        urgency: URGENCY_RANK[result.urgency] ? result.urgency : 'low',
        distanceKm:
          result.distance_km != null && Number.isFinite(reportedDistance)
            ? reportedDistance
            : distanceBetweenKm(userLocation, coordinate),
        matchingItemCount: 0,
      };
      shelters.set(shelterKey, shelter);
    }

    shelter.matchingItemCount += 1;

    if (
      URGENCY_RANK[result.urgency] &&
      URGENCY_RANK[result.urgency] < URGENCY_RANK[shelter.urgency]
    ) {
      shelter.urgency = result.urgency;
    }
  }

  return Array.from(shelters.values());
}

function getRegion(coordinate, radiusKm) {
  const radius = Math.max(0, Number(radiusKm));
  const latitudeDelta = Math.max(0.01, (radius * 2) / 111);
  const longitudeScale = Math.max(
    Math.abs(Math.cos((coordinate.latitude * Math.PI) / 180)),
    0.01
  );

  return {
    ...coordinate,
    latitudeDelta: Math.min(latitudeDelta, 180),
    longitudeDelta: Math.min(Math.max(0.01, latitudeDelta / longitudeScale), 360),
  };
}

export default function ShelterMapView({
  userLocation,
  radiusKm = 10,
  results = [],
  selectedShelterId,
  onSelectShelter,
}) {
  const mapRef = useRef(null);
  const [mapReady, setMapReady] = useState(false);
  const normalizedUserLocation = normalizeLocation(userLocation);
  const shelters = groupResultsByShelter(results, normalizedUserLocation);
  const selectedShelter = shelters.find(
    (shelter) => String(shelter.shelterId) === String(selectedShelterId)
  );
  const targetCoordinate = selectedShelter?.coordinate || normalizedUserLocation;

  useEffect(() => {
    if (mapReady) {
      mapRef.current?.animateToRegion(getRegion(targetCoordinate, radiusKm), 500);
    }
  }, [
    mapReady,
    radiusKm,
    selectedShelterId,
    normalizedUserLocation.latitude,
    normalizedUserLocation.longitude,
    targetCoordinate.latitude,
    targetCoordinate.longitude,
  ]);

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        initialRegion={getRegion(normalizedUserLocation, radiusKm)}
        onMapReady={() => setMapReady(true)}
        style={styles.map}
      >
        <Circle
          center={normalizedUserLocation}
          fillColor="rgba(8, 126, 120, 0.12)"
          radius={Number(radiusKm) * 1000}
          strokeColor="rgba(8, 126, 120, 0.72)"
          strokeWidth={2}
        />

        {shelters.map((shelter) => {
          const handleSelect = () => onSelectShelter?.(shelter.shelterId);

          return (
            <Marker
              key={String(shelter.shelterId)}
              coordinate={shelter.coordinate}
              pinColor={URGENCY_COLOR[shelter.urgency]}
              onPress={handleSelect}
              onCalloutPress={handleSelect}
            >
              <Callout>
                <View style={styles.callout}>
                  <Text style={styles.shelterName}>{shelter.name}</Text>
                  <Text style={styles.calloutDetail}>
                    {shelter.distanceKm.toFixed(1)} km away
                  </Text>
                  <Text style={styles.calloutDetail}>
                    {shelter.matchingItemCount}{' '}
                    {shelter.matchingItemCount === 1 ? 'matching item' : 'matching items'}
                  </Text>
                </View>
              </Callout>
            </Marker>
          );
        })}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
    width: '100%',
  },
  callout: {
    minWidth: 150,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  shelterName: {
    color: '#202B30',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  calloutDetail: {
    color: '#526269',
    fontSize: 12,
    marginTop: 2,
  },
});