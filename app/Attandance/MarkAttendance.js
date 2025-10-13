import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Animated, Image, Platform, PermissionsAndroid, Linking } from 'react-native';
import { usePermissions } from '../GlobalVariables/PermissionsContext';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { 
  faCamera, 
  faMapMarkerAlt, 
  faCheckCircle, 
  faSpinner,
  faClock,
  faCalendar,
  faExclamationCircle,
  faSync,
  faCog
} from '@fortawesome/free-solid-svg-icons';
import { getCurrentLocation } from '../WorkOrders/geoLocation';
import Geolocation from '@react-native-community/geolocation';
import { useNavigation } from '@react-navigation/native';

const MarkAttendance = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selfieUri, setSelfieUri] = useState(null);
  const [isVerifying, setIsVerifying] = useState(true);
  const [isInsideGeofence, setIsInsideGeofence] = useState(false);
  const [isMarking, setIsMarking] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [marked, setMarked] = useState(false);
  const [distance, setDistance] = useState(null);
  const [locationServiceEnabled, setLocationServiceEnabled] = useState(false);
  const [hasLocationPermission, setHasLocationPermission] = useState(false);
  
  const navigation = useNavigation();
  const { myCoordinates, setMyCordinates, siteCoordinates, nightMode } = usePermissions();
  
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const refreshRotateAnim = useRef(new Animated.Value(0)).current;
  const allowedGeoAttandance = siteCoordinates.geoAttd
  const GEOFENCE_RADIUS = siteCoordinates?.rad || 200;
  const SITE_LOCATION = {
    latitude: siteCoordinates?.lat || null,
    longitude: siteCoordinates?.lng || null,
  };

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    checkLocationAndVerify();
  }, [myCoordinates]);

  useEffect(() => {
    if (isVerifying) {
      Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        })
      ).start();
    }
  }, [isVerifying]);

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

  const handleCaptureImage = () => {
    navigation.navigate("CameraScreen", {
      onPictureTaken: async (uri) => {
        try {
          setSelfieUri(uri);
          // Add your image processing logic here if needed
        } catch (error) {
          console.error("Image capture error:", error);
        }
      },
    });
  };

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

  const checkLocationAndVerify = async () => {
    const isLocationAvailable = await checkLocationStatus();
    
    if (!isLocationAvailable) {
      setIsVerifying(false);
      setIsInsideGeofence(false);
      return;
    }

    if (myCoordinates?.la && myCoordinates?.lg && SITE_LOCATION.latitude && SITE_LOCATION.longitude) {
      const dist = getDistanceInMeters(
        myCoordinates.la,
        myCoordinates.lg,
        SITE_LOCATION.latitude,
        SITE_LOCATION.longitude
      );
      setDistance(dist);
      const isInside = dist <= GEOFENCE_RADIUS;
      setIsInsideGeofence(isInside);
      setIsVerifying(false);
    } else {
      setTimeout(() => setIsVerifying(false), 1000);
    }
  };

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

  const handleRefreshLocation = useCallback(async () => {
    setIsRefreshing(true);
    Animated.loop(
      Animated.timing(refreshRotateAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      })
    ).start();

    await getCurrentLocation((data) => setMyCordinates(data));
    
    setTimeout(() => {
      setIsRefreshing(false);
      refreshRotateAnim.setValue(0);
      setIsVerifying(true);
    }, 1000);
  }, [setMyCordinates, refreshRotateAnim]);

  const openLocationSettings = () => Linking.openSettings();

  const handleMarkAttendance = async () => {
    if (!selfieUri) {
      alert('Please take a selfie first');
      return;
    }

    setIsMarking(true);
    
    // Simulate API call - replace with actual API
    setTimeout(() => {
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }).start();
      
      setIsMarking(false);
      setMarked(true);
      
      setTimeout(() => {
        setMarked(false);
        setSelfieUri(null);
        scaleAnim.setValue(0);
      }, 3000);
    }, 1500);
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit'
    });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const refreshSpin = refreshRotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const styles = getStyles(nightMode);

  if (isVerifying) {
    return (
      <View style={styles.container}>
        <View style={styles.centerContent}>
          <Animated.View style={{ transform: [{ rotate: spin }] }}>
            <FontAwesomeIcon icon={faSpinner} size={60} color={nightMode ? '#5E9EFF' : '#5F259F'} />
          </Animated.View>
          <Text style={styles.verifyingText}>Verifying location...</Text>
        </View>
      </View>
    );
  }

  if (!isInsideGeofence) {
    const showLocationServiceWarning = !locationServiceEnabled || !hasLocationPermission;
    
    return (
      <View style={styles.container}>
        <View style={styles.centerContent}>
          <View style={styles.errorIcon}>
            <FontAwesomeIcon 
              icon={showLocationServiceWarning ? faExclamationCircle : faMapMarkerAlt} 
              size={60} 
              color="#EF4444" 
            />
          </View>
          <Text style={styles.errorTitle}>
            {showLocationServiceWarning ? 'Location Required' : 'Outside Attendance Zone'}
          </Text>
          <Text style={styles.errorMessage}>
            {showLocationServiceWarning
              ? 'Enable location services to mark attendance'
              : `You must be within ${GEOFENCE_RADIUS}m of your workplace to mark attendance`}
          </Text>
          {distance !== null && !showLocationServiceWarning && (
            <View style={styles.distanceBox}>
              <Text style={styles.distanceLabel}>Current Distance</Text>
              <Text style={styles.distanceValue}>
                {distance < 1000 ? `${Math.round(distance)} m` : `${(distance / 1000).toFixed(2)} km`}
              </Text>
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
  }

  if (marked) {
    return (
      <View style={styles.container}>
        <View style={styles.centerContent}>
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <View style={styles.successIcon}>
              <FontAwesomeIcon icon={faCheckCircle} size={80} color="#10B981" />
            </View>
          </Animated.View>
          <Text style={styles.successTitle}>Attendance Marked!</Text>
          <Text style={styles.successTime}>{formatTime(currentTime)}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.dateTimeBox}>
          <View style={styles.dateTimeRow}>
            <FontAwesomeIcon icon={faClock} size={20} color={nightMode ? '#5E9EFF' : '#5F259F'} />
            <Text style={styles.timeText}>{formatTime(currentTime)}</Text>
          </View>
          <View style={styles.dateTimeRow}>
            <FontAwesomeIcon icon={faCalendar} size={16} color={nightMode ? '#a0a0a0' : '#6c757d'} />
            <Text style={styles.dateText}>{formatDate(currentTime)}</Text>
          </View>
        </View>
      </View>

      <View style={styles.selfieSection}>
        <Text style={styles.sectionTitle}>Take Your Selfie</Text>
        
        {selfieUri ? (
          <View style={styles.selfiePreview}>
            <Image source={{ uri: selfieUri }} style={styles.selfieImage} />
            <TouchableOpacity style={styles.retakeButton} onPress={handleCaptureImage}>
              <FontAwesomeIcon icon={faCamera} size={20} color="#fff" />
              <Text style={styles.retakeText}>Retake</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity style={styles.cameraButton} onPress={handleCaptureImage}>
            <FontAwesomeIcon icon={faCamera} size={50} color="#fff" />
            <Text style={styles.cameraText}>Tap to Take Selfie</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.markButton, (!selfieUri || isMarking) && styles.markButtonDisabled]}
          onPress={handleMarkAttendance}
          disabled={!selfieUri || isMarking}
        >
          {isMarking ? (
            <>
              <Animated.View style={{ transform: [{ rotate: spin }] }}>
                <FontAwesomeIcon icon={faSpinner} size={20} color="#fff" />
              </Animated.View>
              <Text style={styles.markButtonText}>Marking...</Text>
            </>
          ) : (
            <>
              <FontAwesomeIcon icon={faCheckCircle} size={20} color="#fff" />
              <Text style={styles.markButtonText}>Mark Attendance</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const getStyles = (nightMode) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: nightMode ? '#1a1a1a' : '#fff',
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  verifyingText: {
    fontSize: 16,
    color: nightMode ? '#d0d0d0' : '#495057',
    marginTop: 16,
  },
  errorIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: nightMode ? '#2d2d2d' : '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  errorTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: nightMode ? '#fff' : '#1a1a1a',
    marginBottom: 12,
    textAlign: 'center',
  },
  errorMessage: {
    fontSize: 15,
    color: nightMode ? '#a0a0a0' : '#6c757d',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  distanceBox: {
    backgroundColor: nightMode ? '#2d2d2d' : '#f8f9fa',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 24,
  },
  distanceLabel: {
    fontSize: 12,
    color: nightMode ? '#a0a0a0' : '#6c757d',
    marginBottom: 8,
  },
  distanceValue: {
    fontSize: 24,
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
  header: {
    padding: 20,
    backgroundColor: nightMode ? '#2d2d2d' : '#f8f9fa',
  },
  dateTimeBox: {
    backgroundColor: nightMode ? '#1a1a1a' : '#fff',
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  dateTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  timeText: {
    fontSize: 28,
    fontWeight: '700',
    color: nightMode ? '#fff' : '#1a1a1a',
    marginLeft: 12,
  },
  dateText: {
    fontSize: 14,
    color: nightMode ? '#a0a0a0' : '#6c757d',
    marginLeft: 12,
  },
  selfieSection: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: nightMode ? '#fff' : '#1a1a1a',
    marginBottom: 24,
  },
  cameraButton: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: nightMode ? '#5E9EFF' : '#5F259F',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  cameraText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 12,
  },
  selfiePreview: {
    width: 250,
    height: 250,
    borderRadius: 125,
    overflow: 'hidden',
    position: 'relative',
  },
  selfieImage: {
    width: '100%',
    height: '100%',
  },
  retakeButton: {
    position: 'absolute',
    bottom: 16,
    right: 66,
    backgroundColor: nightMode ? '#5E9EFF' : '#5F259F',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  retakeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  footer: {
    padding: 20,
  },
  markButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 16,
    borderRadius: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  markButtonDisabled: {
    backgroundColor: nightMode ? '#3d3d3d' : '#d0d0d0',
  },
  markButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 12,
  },
  successIcon: {
    marginBottom: 24,
  },
  successTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: '#10B981',
    marginBottom: 12,
  },
  successTime: {
    fontSize: 20,
    color: nightMode ? '#d0d0d0' : '#495057',
    fontWeight: '600',
  },
});

export default MarkAttendance;
