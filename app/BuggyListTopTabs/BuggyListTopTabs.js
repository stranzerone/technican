import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { usePermissions } from '../GlobalVariables/PermissionsContext';
import BuggyListPage from '../BuggyList/BuggyListScreen';
import CommentsPage from '../WoComments/WoCommentsScreen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

const BuggyListTopTabs = ({ route }) => {
  const [isCommentOpen, setCommentOpen] = useState(true);
  const [showVerificationModal, setShowVerificationModal] = useState(true);
  const [isLocationVerified, setIsLocationVerified] = useState(false);
  
  const uuid = route.params.workOrder;
  const wo = route.params.wo;
  const restricted = route.params.restricted;
  const restrictedTime = route.params.restrictedTime;
  const as = route.params.as || {};
  const wo_type = route.params.wo_type || null;
  const { siteCoordinates, nightMode } = usePermissions();
  
  const isGeoFencingRequired = siteCoordinates?.geoWo === true;
  const handleBuggyChange = (value) => setCommentOpen(value);

  const handleLocationVerified = (verified) => {
    setIsLocationVerified(verified);
    setTimeout(() => {
      setShowVerificationModal(false);
    }, 800);
  };

  const handleCloseModal = () => {
    setShowVerificationModal(false);
  };

  const styles = getStyles(nightMode);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={styles.container}>
        {/* {isGeoFencingRequired && (
          <LocationVerificationModal
            visible={showVerificationModal}
            onVerified={handleLocationVerified}
            onClose={handleCloseModal}
          />
        )}
         */}
        {isCommentOpen ? (
          <BuggyListPage
            restricted={restricted}
            restrictedTime={restrictedTime}
            wo_type={wo_type}
            uuid={uuid}
            wo={wo}
            as={as}
            handleBuggyChange={handleBuggyChange}
            isGeoFencingRequired={isGeoFencingRequired}
          />
        ) : (
          <CommentsPage WoUuId={uuid} handleBuggyChange={handleBuggyChange} />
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
});

export default BuggyListTopTabs;
