import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Linking,
  StyleSheet,
  Modal,
} from 'react-native';

import { checkAppUpdate } from '../../utils/AppUpdateChecker';

const UpdateAppScreen = () => {
  const [modalVisible, setModalVisible] = useState(false);

  const redirectToPlayStore = () => {
    const packageName = 'com.sumasamu.isocietyManagerAdmin';
    const playStoreUrl = `https://play.google.com/store/apps/details?id=${packageName}`;
    Linking.openURL(playStoreUrl).catch(err => console.error("Failed to open URL:", err));
  };

  const getAppVersion = async () => {
    try {
      const response = await checkAppUpdate();
      console.log(response, 'this is response for update');
      setModalVisible(response);
    } catch (error) {
      console.error('Error checking version:', error);
    }
  };

  useEffect(() => {
    getAppVersion();
  }, []);

  return (
    <Modal
      visible={modalVisible}
      transparent
      animationType="fade"
      onRequestClose={() => setModalVisible(false)}
    >
      <View style={styles.overlay}>
        <View style={styles.popup}>
      <Image
  source={{ uri: 'https://factech.co.in/fronts/images/Final_Logo_grey.png' }}
  style={{
    width: 120,
    height: 90,
  }}
  resizeMode="contain"
/>


          <Text style={styles.heading}>Update Available</Text>
          <Text style={styles.message}>
            A new version of the app is available. Please click to update now.
          </Text>

          <TouchableOpacity style={styles.updateButton} onPress={redirectToPlayStore}>
            <Text style={styles.updateText}>Update Now</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.laterButton} onPress={() => setModalVisible(false)}>
            <Text style={styles.laterText}>Do It Later</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  popup: {
    width: '85%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    elevation: 10,
  },
  playIcon: {
    width: 64,
    height: 64,
    marginBottom: 16,
  },
  heading: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#074B7C',
    marginBottom: 10,
    textAlign: 'center',
  },
  message: {
    fontSize: 15,
    color: '#555',
    textAlign: 'center',
    marginBottom: 24,
  },
  updateButton: {
    backgroundColor: '#074B7C',
    paddingVertical: 12,
    borderRadius: 8,
    width: '100%',
    marginBottom: 12,
  },
  updateText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
  },
  laterButton: {
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    width: '100%',
  },
  laterText: {
    color: '#555',
    fontSize: 15,
    textAlign: 'center',
  },
});

export default UpdateAppScreen;
