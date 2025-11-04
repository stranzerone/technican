import React, { useState } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { usePermissions } from '../GlobalVariables/PermissionsContext';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faCalendarCheck } from '@fortawesome/free-solid-svg-icons';
import LocationVerificationModal from '../Models/LocationVerification';

const MyAttendance = () => {
  const { nightMode, siteCoordinates } = usePermissions();
  const [showVerificationModal, setShowVerificationModal] = useState(true);
  const [isLocationVerified, setIsLocationVerified] = useState(false);
  
  const isGeoFencingRequired = siteCoordinates?.geoAttd === true;
  const styles = getStyles(nightMode);

  const handleLocationVerified = (verified) => {
    setIsLocationVerified(verified);
    setTimeout(() => {
      setShowVerificationModal(false);
    }, 800);
  };

  const handleCloseModal = () => {
    setShowVerificationModal(false);
  };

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

      <View style={styles.iconContainer}>
        <FontAwesomeIcon icon={faCalendarCheck} size={64} color={nightMode ? '#5E9EFF' : '#5F259F'} />
      </View>
      <Text style={styles.title}>Coming Soon</Text>
      <Text style={styles.description}>
        Your attendance history will be available here
      </Text>
      
      {isLocationVerified && (
        <View style={styles.verifiedBadge}>
          <Text style={styles.verifiedText}>✓ Location Verified</Text>
        </View>
      )}
    </View>
  );
};

const getStyles = (nightMode) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: nightMode ? '#1a1a1a' : '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: nightMode ? '#2d2d2d' : '#f8f9fa',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: nightMode ? '#fff' : '#1a1a1a',
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    color: nightMode ? '#a0a0a0' : '#6c757d',
    textAlign: 'center',
  },
  verifiedBadge: {
    marginTop: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#10B981',
    borderRadius: 20,
  },
  verifiedText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default MyAttendance;
