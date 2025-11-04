import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Animated, Image } from 'react-native';
import { usePermissions } from '../GlobalVariables/PermissionsContext';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { 
  faCamera, 
  faCheckCircle, 
  faSpinner,
  faClock,
  faCalendar
} from '@fortawesome/free-solid-svg-icons';
import { useNavigation } from '@react-navigation/native';
import LocationVerificationModal from '../Models/LocationVerification';

const MarkAttendance = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selfieUri, setSelfieUri] = useState(null);
  const [isMarking, setIsMarking] = useState(false);
  const [marked, setMarked] = useState(false);
  const [showVerificationModal, setShowVerificationModal] = useState(true);
  const [isLocationVerified, setIsLocationVerified] = useState(false);
  
  const navigation = useNavigation();
  const { siteCoordinates, nightMode } = usePermissions();
  
  const scaleAnim = React.useRef(new Animated.Value(0)).current;
  const rotateAnim = React.useRef(new Animated.Value(0)).current;

  const isGeoFencingRequired = siteCoordinates?.geoAttd === true;

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleLocationVerified = (verified) => {
    setIsLocationVerified(verified);
    setShowVerificationModal(false);
  };

  const handleCloseModal = () => {
    setShowVerificationModal(false);
  };

  const handleCaptureImage = () => {
    navigation.navigate("CameraScreen", {
      onPictureTaken: async (uri) => {
        try {
          setSelfieUri(uri);
        } catch (error) {
          console.error("Image capture error:", error);
        }
      },
    });
  };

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

  const styles = getStyles(nightMode);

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
      {/* Location Verification Modal */}
      {isGeoFencingRequired && (
        <LocationVerificationModal
          visible={showVerificationModal}
          onVerified={handleLocationVerified}
          onClose={handleCloseModal}
        />
      )}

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
