import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Linking, Platform, Animated, Modal, PermissionsAndroid, BackHandler } from 'react-native';
import { usePermissions } from '../GlobalVariables/PermissionsContext';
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
import { useNavigation } from '@react-navigation/native';

const LocationVerificationModal = ({ visible, onVerified, onClose }) => {
  const [isVerifying, setIsVerifying] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isInsideGeofence, setIsInsideGeofence] = useState(false);
  const [distance, setDistance] = useState(null);
  const [locationServiceEnabled, setLocationServiceEnabled] = useState(false);
  const [hasLocationPermission, setHasLocationPermission] = useState(false);
  const [verificationTrigger, setVerificationTrigger] = useState(0);
  const navigation = useNavigation();
  
  const { myCoordinates, setMyCordinates, siteCoordinates, nightMode } = usePermissions();
  
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const refreshRotateAnim = useRef(new Animated.Value(0)).current;
  const hasInitialized = useRef(false);
  const hadExistingCoordinates = useRef(false);

  const GEOFENCE_RADIUS = siteCoordinates?.rad || 200;
  const SITE_LOCATION = {
    latitude: siteCoordinates?.lat || null,
    longitude: siteCoordinates?.lng || null,
  };

  const openLocationSettings = () => Linking.openSettings();

  const getDistanceInMeters = useCallback((lat1, lon1, lat2, lon2) => {
    const R = 6371e3;
    const toRad = (deg) => (deg * Math.PI) / 180;
    const φ1 = toRad(lat1);
    const φ2 = toRad(lat2);
    const Δφ = toRad(lat2 - lat1);
    const Δλ = toRad(lon2 - lon1);
    const a = Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }, []);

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
      if (myCoordinates?.la && myCoordinates?.lg) {
        let hasPermission = true;
        if (Platform.OS === 'android') {
          hasPermission = await checkAndroidLocationPermission();
        }
        setHasLocationPermission(hasPermission);
        setLocationServiceEnabled(true);
        return hasPermission;
      }
      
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
  }, [myCoordinates?.la, myCoordinates?.lg, checkAndroidLocationPermission, checkLocationServiceStatus]);

  const handleRefreshLocation = useCallback(async () => {
    setIsRefreshing(true);
    setIsVerifying(true);
    hadExistingCoordinates.current = false;
    
    const loop = Animated.loop(
      Animated.timing(refreshRotateAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      })
    );
    loop.start();

    const isLocationAvailable = await checkLocationStatus();
    if (isLocationAvailable) {
      await getCurrentLocation((data) => {
        setMyCordinates(data);
        setVerificationTrigger(prev => prev + 1);
      });
    }
    
    setTimeout(() => {
      setIsRefreshing(false);
      loop.stop();
      refreshRotateAnim.setValue(0);
    }, 1500);
  }, [checkLocationStatus, setMyCordinates, refreshRotateAnim]);

  const handleGoBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  // Handle hardware back button
  useEffect(() => {
    if (!visible) return;

    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      handleGoBack();
      return true;
    });

    return () => backHandler.remove();
  }, [visible, handleGoBack]);

  // Initial check when modal opens
  useEffect(() => {
    if (visible && !hasInitialized.current) {
      hasInitialized.current = true;
      setIsVerifying(true);
      
      scaleAnim.setValue(0);
      fadeAnim.setValue(0);
      
      hadExistingCoordinates.current = !!(myCoordinates?.la && myCoordinates?.lg);
      
      if (!myCoordinates?.la || !myCoordinates?.lg) {
        checkLocationStatus().then((isAvailable) => {
          if (isAvailable) {
            getCurrentLocation((data) => {
              setMyCordinates(data);
              setVerificationTrigger(prev => prev + 1);
            });
          } else {
            setIsVerifying(false);
          }
        });
      } else {
        checkLocationStatus();
        setVerificationTrigger(prev => prev + 1);
      }
    }
    
    if (!visible) {
      hasInitialized.current = false;
      hadExistingCoordinates.current = false;
      setIsVerifying(true);
      setIsInsideGeofence(false);
      setDistance(null);
      scaleAnim.setValue(0);
      fadeAnim.setValue(0);
    }
  }, [visible, scaleAnim, fadeAnim]);

  // Verification logic - triggered by verificationTrigger
  useEffect(() => {
    if (!visible || verificationTrigger === 0) return;

    if (myCoordinates?.la && myCoordinates?.lg && SITE_LOCATION.latitude && SITE_LOCATION.longitude) {
      const dist = getDistanceInMeters(
        myCoordinates.la,
        myCoordinates.lg,
        SITE_LOCATION.latitude,
        SITE_LOCATION.longitude
      );
      
      setDistance(dist);
      const inside = dist <= GEOFENCE_RADIUS;
      setIsInsideGeofence(inside);

      const verificationDelay = hadExistingCoordinates.current ? 0 : 800;

      const timeout = setTimeout(() => {
        setIsVerifying(false);
        
        if (inside) {
          Animated.parallel([
            Animated.spring(scaleAnim, {
              toValue: 1,
              tension: 50,
              friction: 7,
              useNativeDriver: true,
            }),
            Animated.timing(fadeAnim, {
              toValue: 1,
              duration: 300,
              useNativeDriver: true,
            }),
          ]).start();

          setTimeout(() => {
            onVerified(true);
            onClose();
          }, 100);
        }
      }, verificationDelay);

      return () => clearTimeout(timeout);
    } else {
      const timeout = setTimeout(() => {
        setIsVerifying(false);
      }, 100);
      
      return () => clearTimeout(timeout);
    }
  }, [verificationTrigger, visible, getDistanceInMeters, GEOFENCE_RADIUS, SITE_LOCATION.latitude, SITE_LOCATION.longitude, myCoordinates, onVerified, onClose, scaleAnim, fadeAnim]);

  useEffect(() => {
    if (isVerifying) {
      const loop = Animated.loop(
        Animated.timing(rotateAnim, { toValue: 1, duration: 500, useNativeDriver: true })
      );
      loop.start();
      return () => loop.stop();
    } else {
      rotateAnim.setValue(0);
    }
  }, [isVerifying, rotateAnim]);

  const formatDistance = (dist) => {
    if (dist === null || dist === undefined) return 'N/A';
    return dist < 1000 ? `${Math.round(dist)} m` : `${(dist / 1000).toFixed(2)} km`;
  };

  const formatCoordinate = (coord) => {
    if (coord === null || coord === undefined) return 'N/A';
    return typeof coord === 'number' ? coord.toFixed(6) : 'N/A';
  };

  const spin = rotateAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const refreshSpin = refreshRotateAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const styles = getStyles(nightMode);

  const renderVerifyingContent = () => (
    <View style={styles.contentCenter}>
      <Animated.View style={[styles.iconCircle, { transform: [{ rotate: spin }] }]}>
        <FontAwesomeIcon icon={faSpinner} size={48} color={nightMode ? '#5E9EFF' : '#5F259F'} />
      </Animated.View>
      <Text style={styles.mainText}>Verifying location...</Text>
      <Text style={styles.subText}>Please wait</Text>
    </View>
  );

  const renderSuccessContent = () => (
    <View style={styles.contentCenter}>
      <Animated.View style={[styles.iconCircle, styles.successCircle, { transform: [{ scale: scaleAnim }], opacity: fadeAnim }]}>
        <FontAwesomeIcon icon={faCheckCircle} size={48} color="#fff" />
      </Animated.View>
      <Text style={styles.successText}>Location Verified!</Text>
    </View>
  );

  const renderFailureContent = () => {
    const showLocationServiceWarning = !locationServiceEnabled || !hasLocationPermission;
    
    return (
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

        <View style={styles.distanceBox}>
          <View style={styles.infoRow}>
            <Text style={styles.distanceLabel}>Your Location</Text>
            <Text style={styles.coordinateValue}>
              {formatCoordinate(myCoordinates?.la)}, {formatCoordinate(myCoordinates?.lg)}
            </Text>
          </View>
          
          {distance !== null && (
            <View style={[styles.infoRow, styles.distanceRow]}>
              <Text style={styles.distanceLabel}>Away from Location</Text>
              <Text style={styles.distanceValue}>{formatDistance(distance)}</Text>
            </View>
          )}
        </View>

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

        <TouchableOpacity
          style={styles.closeButton}
          onPress={handleGoBack}
        >
          <Text style={styles.closeButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={handleGoBack}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {isVerifying ? renderVerifyingContent() : isInsideGeofence ? renderSuccessContent() : renderFailureContent()}
        </View>
      </View>
    </Modal>
  );
};

const getStyles = (nightMode) => StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: nightMode ? '#1a1a1a' : '#fff',
    borderRadius: 20,
    width: '85%',
    maxWidth: 400,
    padding: 24,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  contentCenter: {
    alignItems: 'center',
    justifyContent: 'center',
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
  successCircle: {
    backgroundColor: '#10B981',
  },
  successText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#10B981',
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
    backgroundColor: nightMode ? '#2d2d2d' : '#f8f9fa',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    width: '100%',
    borderWidth: 1,
    borderColor: nightMode ? '#3d3d3d' : '#e0e0e0',
  },
  infoRow: {
    marginBottom: 12,
  },
  distanceRow: {
    marginBottom: 0,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: nightMode ? '#3d3d3d' : '#e0e0e0',
  },
  distanceLabel: {
    fontSize: 11,
    color: nightMode ? '#a0a0a0' : '#6c757d',
    marginBottom: 6,
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  coordinateValue: {
    fontSize: 13,
    color: nightMode ? '#d0d0d0' : '#495057',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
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
    marginBottom: 12,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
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
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  closeButton: {
    width: '100%',
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: nightMode ? '#3d3d3d' : '#e0e0e0',
  },
  closeButtonText: {
    color: nightMode ? '#a0a0a0' : '#6c757d',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default LocationVerificationModal;
