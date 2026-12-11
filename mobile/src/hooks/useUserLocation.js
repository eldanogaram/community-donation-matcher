import { useCallback, useEffect, useState } from 'react';
import * as Location from 'expo-location';

const DEFAULT_FALLBACK_LOCATION = {
  latitude: 40.4169,
  longitude: -3.7035,
};

function getValidFallbackLocation(fallbackLocation) {
  const { latitude, longitude } = fallbackLocation || {};

  if (
    Number.isFinite(latitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    Number.isFinite(longitude) &&
    longitude >= -180 &&
    longitude <= 180
  ) {
    return { latitude, longitude };
  }

  return DEFAULT_FALLBACK_LOCATION;
}

export function useUserLocation(fallbackLocation) {
  const fallback = getValidFallbackLocation(fallbackLocation);
  const [location, setLocation] = useState(() => fallback);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshLocation = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const permission = await Location.requestForegroundPermissionsAsync();

      if (permission.status !== 'granted') {
        setLocation(fallback);
        setError('Location permission denied; using default coordinates');
        return;
      }

      const currentPosition = await Location.getCurrentPositionAsync({});
      setLocation({
        latitude: currentPosition.coords.latitude,
        longitude: currentPosition.coords.longitude,
      });
      setError(null);
    } catch (locationError) {
      setLocation(fallback);
      setError(
        locationError instanceof Error && locationError.message
          ? `${locationError.message}; using default coordinates`
          : 'Unable to retrieve location; using default coordinates'
      );
    } finally {
      setLoading(false);
    }
  }, [fallback.latitude, fallback.longitude]);

  useEffect(() => {
    refreshLocation();
  }, [refreshLocation]);

  return { location, loading, error, refreshLocation };
}