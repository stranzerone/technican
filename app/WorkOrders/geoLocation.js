import Geolocation from '@react-native-community/geolocation';
import { PermissionsAndroid, Platform } from 'react-native';
import { usePermissions } from '../GlobalVariables/PermissionsContext';
export const   getCurrentLocation = async(setCordinates)=> {
  try {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
      );
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        console.warn('❌ Location permission denied');
        return;
      }
    }

    // Try GPS (high accuracy)
    Geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, altitude } = position.coords;
         setCordinates({la:latitude,lg:longitude,al:altitude})

      },
      (error) => {
        console.warn('⚠️ GPS error:', error.message);

        // Fallback: try network-based location (less accurate but faster)
        if (error.code === 3 || error.code === 2) {
          Geolocation.getCurrentPosition(
            (pos) => {
              const { latitude, longitude, altitude } = pos.coords;
              setCordinates({la:latitude,lg:longitude,al:altitude})
            },
            (err2) => console.error('❌ Fallback failed:', err2),
            {
              enableHighAccuracy: false,
              timeout: 30000,
              maximumAge: 60000,
            }
          );
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 30000,       // increase timeout to 30s
        maximumAge: 10000,    // allow cached result
      }
    );
  } catch (err) {
    console.error('Unexpected location error:', err);
  }
}
