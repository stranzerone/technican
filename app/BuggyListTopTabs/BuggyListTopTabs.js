import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Linking, Platform, Animated, AppState, PermissionsAndroid } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { usePermissions } from '../GlobalVariables/PermissionsContext';
import BuggyListPage from '../BuggyList/BuggyListScreen';
import CommentsPage from '../WoComments/WoCommentsScreen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { 
  faCheckCircle,
  faSpinner,
  faTimesCircle,
  faCog,
  faExclamationCircle,
  faSync
} from '@fortawesome/free-solid-svg-icons';
import { getCurrentLocation } from '../WorkOrders/geoLocation';
import Geolocation from '@react-native-community/geolocation';

const BuggyListTopTabs = ({ route }) => {
  const [isCommentOpen, setCommentOpen] = useState(true);
  const [isVerifying, setIsVerifying] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isInsideGeofence, setIsInsideGeofence] = useState(false);
  const [showContent, setShowContent] = useState(false);
  const [distance, setDistance] = useState(null);
  const [locationServiceEnabled, setLocationServiceEnabled] = useState(false);
  const [hasLocationPermission, setHasLocationPermission] = useState(false);
  
  const { myCoordinates, setMyCordinates } = usePermissions();
  const uuid = route.params.workOrder;
  const wo = route.params.wo;
  const restricted = route.params.restricted;
  const restrictedTime = route.params.restrictedTime;
  const as = route.params.as || {};
  const wo_type = route.params.wo_type || null;
  const navigation = useNavigation();
  const { siteCoordinates, nightMode } = usePermissions();
  
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const refreshRotateAnim = useRef(new Animated.Value(0)).current;
  const appState = useRef(AppState.currentState);
  const verificationTimeoutRef = useRef(null);

  const isGeoFencingRequired = siteCoordinates?.geoWo === true;
  const handleBuggyChange = (value) => setCommentOpen(value);
  const GEOFENCE_RADIUS = siteCoordinates?.rad || 200;
  const SITE_LOCATION = {
    latitude: siteCoordinates?.lat || null,
    longitude: siteCoordinates?.lng || null,
  };

  const openLocationSettings = () => Linking.openSettings();

  const getDistanceInMeters = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3;
    const toRad = (deg) => (deg * Math.PI) / 180;
    const φ1 = toRad(lat1);
    const φ2 = toRad(lat2);
    const Δφ = toRad(lat2 - lat1);
    const Δλ = toRad(lon2 - lon1);
    const a = Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const checkAndroidLocationPermission = useCallback(async () => {
    try {
      return await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
    } catch (error) {
      return false;
    }
  }, []);

  const checkLocationServiceStatus = useCallback(() => {
    return new Promise((resolve) => {
      Geolocation.getCurrentPosition(
        () => {
          setLocationServiceEnabled(true);
          resolve(true);
        },
        (error) => {
          const isEnabled = error.code !== 2;
          setLocationServiceEnabled(isEnabled);
          resolve(isEnabled);
        },
        { enableHighAccuracy: false, timeout: 2000, maximumAge: 0 }
      );
    });
  }, []);

  const checkLocationStatus = useCallback(async () => {
    try {
      let hasPermission = true;
      if (Platform.OS === 'android') {
        hasPermission = await checkAndroidLocationPermission();
      }
      setHasLocationPermission(hasPermission);
      if (!hasPermission) {
        setLocationServiceEnabled(false);
        return false;
      }
      const serviceEnabled = await checkLocationServiceStatus();
      return hasPermission && serviceEnabled;
    } catch (error) {
      return false;
    }
  }, [checkAndroidLocationPermission, checkLocationServiceStatus]);

  const fetchLocation = useCallback(async () => {
    const isLocationAvailable = await checkLocationStatus();
    if (isLocationAvailable) {
      await getCurrentLocation((data) => setMyCordinates(data));
    } else {
      setIsVerifying(false);
    }
  }, [checkLocationStatus, setMyCordinates]);

  const handleRefreshLocation = useCallback(async () => {
    setIsRefreshing(true);
    Animated.loop(
      Animated.timing(refreshRotateAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      })
    ).start();

    await fetchLocation();
    
    setTimeout(() => {
      setIsRefreshing(false);
      refreshRotateAnim.setValue(0);
      setIsVerifying(true);
    }, 1000);
  }, [fetchLocation, refreshRotateAnim]);

  useEffect(() => {
    if (!isGeoFencingRequired) return;
    const subscription = AppState.addEventListener('change', async (nextAppState) => {
      if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
        const isAvailable = await checkLocationStatus();
        if (isAvailable) await fetchLocation();
      }
      appState.current = nextAppState;
    });
    return () => subscription.remove();
  }, [isGeoFencingRequired, checkLocationStatus, fetchLocation]);

  useEffect(() => {
    const initialize = async () => {
      if (isGeoFencingRequired) {
        await checkLocationStatus();
        await fetchLocation();
      } else {
        setIsVerifying(false);
        setIsInsideGeofence(true);
        setShowContent(true);
      }
    };
    initialize();
  }, [isGeoFencingRequired]);

  useEffect(() => {
    if (!isGeoFencingRequired) return;
    if (verificationTimeoutRef.current) clearTimeout(verificationTimeoutRef.current);

    const verifyLocation = async () => {
      const isLocationAvailable = await checkLocationStatus();
      if (!isLocationAvailable) {
        setIsVerifying(false);
        setIsInsideGeofence(false);
        return;
      }

      if (myCoordinates?.la && myCoordinates?.lg && SITE_LOCATION.latitude && SITE_LOCATION.longitude) {
        const calculatedDistance = getDistanceInMeters(
          myCoordinates.la,
          myCoordinates.lg,
          SITE_LOCATION.latitude,
          SITE_LOCATION.longitude
        );
        setDistance(calculatedDistance);
        const isInside = calculatedDistance <= GEOFENCE_RADIUS;
        
        verificationTimeoutRef.current = setTimeout(() => {
          setIsVerifying(false);
          setIsInsideGeofence(isInside);
          if (isInside) {
            Animated.parallel([
              Animated.spring(scaleAnim, { toValue: 1, friction: 8, tension: 40, useNativeDriver: true }),
              Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
            ]).start();
            setTimeout(() => setShowContent(true), 300);
          }
        }, 300);
      } else {
        verificationTimeoutRef.current = setTimeout(() => {
          setIsVerifying(false);
          setIsInsideGeofence(false);
        }, 800);
      }
    };

    verifyLocation();
    return () => {
      if (verificationTimeoutRef.current) clearTimeout(verificationTimeoutRef.current);
    };
  }, [isGeoFencingRequired, myCoordinates, siteCoordinates, checkLocationStatus]);

  useEffect(() => {
    if (isVerifying) {
      Animated.loop(
        Animated.timing(rotateAnim, { toValue: 1, duration: 1200, useNativeDriver: true })
      ).start();
    } else {
      rotateAnim.setValue(0);
    }
  }, [isVerifying, rotateAnim]);

  const formatDistance = (dist) => {
    if (dist === null || dist === undefined) return 'N/A';
    return dist < 1000 ? `${Math.round(dist)} m` : `${(dist / 1000).toFixed(2)} km`;
  };

  const spin = rotateAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const refreshSpin = refreshRotateAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const styles = getStyles(nightMode);

  const renderVerifyingScreen = () => (
    <View style={styles.fullScreenContainer}>
      <View style={styles.contentCenter}>
        <Animated.View style={[styles.iconCircle, { transform: [{ rotate: spin }] }]}>
          <FontAwesomeIcon icon={faSpinner} size={48} color={nightMode ? '#5E9EFF' : '#5F259F'} />
        </Animated.View>
        <Text style={styles.mainText}>Verifying location...</Text>
        <Text style={styles.subText}>Please wait</Text>
      </View>
    </View>
  );

  const renderSuccessScreen = () => (
    <View style={styles.successContainer}>
      <Animated.View style={[styles.iconCircle, styles.successCircle, { transform: [{ scale: scaleAnim }], opacity: fadeAnim }]}>
        <FontAwesomeIcon icon={faCheckCircle} size={48} color="#fff" />
      </Animated.View>
      <Text style={styles.successText}>Location Verified</Text>
    </View>
  );

  const renderFailureScreen = () => {
    const showLocationServiceWarning = !locationServiceEnabled || !hasLocationPermission;
    
    return (
      <View style={styles.fullScreenContainer}>
        <View style={styles.contentCenter}>
          <View style={[styles.iconCircle, styles.errorCircle]}>
            <FontAwesomeIcon 
              icon={showLocationServiceWarning ? faExclamationCircle : faTimesCircle} 
              size={48} 
              color="#fff" 
            />
          </View>
          <Text style={styles.mainText}>
            {showLocationServiceWarning ? 'Location Required' : 'Access Denied'}
          </Text>
          <Text style={styles.subText}>
            {showLocationServiceWarning
              ? 'Enable location to continue'
              : `Move within ${GEOFENCE_RADIUS}m of site`}
          </Text>

          {distance !== null && (
            <View style={styles.distanceBox}>
              <Text style={styles.distanceLabel}>Distance</Text>
              <Text style={styles.distanceValue}>{formatDistance(distance)}</Text>
            </View>
          )}

          <View style={styles.buttonRow}>
            <TouchableOpacity 
              style={[styles.button, styles.refreshBtn]} 
              onPress={handleRefreshLocation}
              disabled={isRefreshing}
            >
              <Animated.View style={{ transform: [{ rotate: isRefreshing ? refreshSpin : '0deg' }] }}>
                <FontAwesomeIcon icon={faSync} size={16} color="#fff" />
              </Animated.View>
              <Text style={styles.buttonText}>Refresh</Text>
            </TouchableOpacity>

            {showLocationServiceWarning && (
              <TouchableOpacity style={[styles.button, styles.settingsBtn]} onPress={openLocationSettings}>
                <FontAwesomeIcon icon={faCog} size={16} color="#fff" />
                <Text style={styles.buttonText}>Settings</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  };

  if (!isGeoFencingRequired) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View style={styles.container}>
          {isCommentOpen ? (
            <BuggyListPage
              restricted={restricted}
              restrictedTime={restrictedTime}
              wo_type={wo_type}
              uuid={uuid}
              wo={wo}
              as={as}
              handleBuggyChange={handleBuggyChange}
            />
          ) : (
            <CommentsPage WoUuId={uuid} handleBuggyChange={handleBuggyChange} />
          )}
        </View>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={styles.container}>
        {isVerifying ? (
          renderVerifyingScreen()
        ) : isInsideGeofence && !showContent ? (
          renderSuccessScreen()
        ) : isInsideGeofence && showContent ? (
          isCommentOpen ? (
            <BuggyListPage
              restricted={restricted}
              restrictedTime={restrictedTime}
              wo_type={wo_type}
              uuid={uuid}
              wo={wo}
              as={as}
              handleBuggyChange={handleBuggyChange}
              locationVerified={isInsideGeofence}
            />
          ) : (
            <CommentsPage WoUuId={uuid} handleBuggyChange={handleBuggyChange} />
          )
        ) : (
          renderFailureScreen()
        )}
      </View>
    </GestureHandlerRootView>
  );
};

const getStyles = (nightMode) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: nightMode ? '#1a1a1a' : '#fff',
  },
  fullScreenContainer: {
    flex: 1,
    backgroundColor: nightMode ? '#1a1a1a' : '#f8f9fa',
  },
  contentCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: nightMode ? '#2d2d2d' : '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  successContainer: {
    backgroundColor: nightMode ? '#065f46' : '#10B981',
    paddingVertical: 20,
    alignItems: 'center',
  },
  successCircle: {
    backgroundColor: nightMode ? '#10B981' : '#059669',
    marginBottom: 12,
  },
  successText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  errorCircle: {
    backgroundColor: '#EF4444',
  },
  mainText: {
    fontSize: 20,
    fontWeight: '700',
    color: nightMode ? '#fff' : '#1a1a1a',
    marginBottom: 8,
    textAlign: 'center',
  },
  subText: {
    fontSize: 14,
    color: nightMode ? '#a0a0a0' : '#6c757d',
    textAlign: 'center',
    marginBottom: 24,
  },
  distanceBox: {
    backgroundColor: nightMode ? '#2d2d2d' : '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    minWidth: 200,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: nightMode ? '#3d3d3d' : '#e0e0e0',
  },
  distanceLabel: {
    fontSize: 12,
    color: nightMode ? '#a0a0a0' : '#6c757d',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  distanceValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#EF4444',
  },
  buttonRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  refreshBtn: {
    backgroundColor: '#10B981',
  },
  settingsBtn: {
    backgroundColor: nightMode ? '#5E9EFF' : '#5F259F',
  },
  buttonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default BuggyListTopTabs;
