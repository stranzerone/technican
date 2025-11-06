import React, { useEffect, useLayoutEffect, useState } from 'react';
import { SafeAreaView, View, TextInput, Image, Text, TouchableOpacity, StyleSheet, Platform, ActivityIndicator, Modal } from 'react-native';
import { useNavigation, CommonActions } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import technicianImage from '../../assets/SvgImages/Technician.png';
import DynamicPopup from '../DynamivPopUps/DynapicPopUpScreen';
import UserCard from './MultipleUserCards/MultipleUserCards';
import { APP_VERSION } from '@env';
import { useDispatch } from 'react-redux';
import { fetchAllTeams } from '../../utils/Slices/TeamSlice';
import { Linking } from 'react-native';
import { RegisterAppOneSignal } from '../../services/oneSignal/RegisterOneSIgnal';
import { workOrderService } from '../../services/apis/workorderApis';
import { LoginSrv } from '../../services/LoginSrv';
import NetInfo from '@react-native-community/netinfo';


const NewLoginScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [fullScreenLoading, setFullScreenLoading] = useState(false); // NEW: For navigation loading
  const [popupVisible, setPopupVisible] = useState(false);
  const [popupMessage, setPopupMessage] = useState('');
  const [warningType, setWarningType] = useState(null);
  const [multipleUsers, setMultipleUsers] = useState([]);
  const [showUserCard, setShowUserCard] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const navigation = useNavigation();


  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      const isCurrentlyConnected = state.isConnected;
      setIsOnline(isCurrentlyConnected);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  useLayoutEffect(() => {
    const checkLoginStatus = async () => {
      try {
        const userInfo = await AsyncStorage.getItem('userInfo');
      
        if (userInfo) {
          
            const logRes = await LoginSrv.getLatestLoggedInUser();
            console.log(logRes,'this is log res')
            if (logRes.status === "success" && !logRes.fromCache) {
              await AsyncStorage.setItem('userInfo', JSON.stringify(logRes));
            } else {
              return false;
            }
          
          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: 'Home' }], 
            })
          );
        }
      } catch (error) {
        console.error('Error fetching user info:', error);
      }
    };

    checkLoginStatus();
  }, [navigation]);

  const register = async () => {
    try {
      await workOrderService.appRegisterOneSignal();
    } catch (error) {
      console.error("Error registering OneSignal:", error);
    }
  };

  const handleLogin = async (user) => {
    const showPopup = (message, type = 'error') => {
      setPopupMessage(message);
      setWarningType(type);
      setPopupVisible(true);
    };

    if (!email || !password) {
      return showPopup('Email and Password are required.', 'warning');
    }

    const payload = {
      identity: email,
      password,
      tenant: 0,
      user_id: user?.user_id || null,
    };

    try {
      setLoading(true);
      const response = await LoginSrv.login(payload);
      const data = response?.data;

      if (data?.api_token) {
        setEmail('');
        setPassword('');

        if (['groundstaff', 'admin', 'supervisor'].includes(data.role)) {
          // NEW: Show fullscreen loading before navigation
          setFullScreenLoading(true);
          
          await AsyncStorage.setItem('userInfo', JSON.stringify(response));
          await RegisterAppOneSignal();
          await register();

          // Small delay to ensure loading screen is visible
          setTimeout(() => {
            navigation.dispatch(
              CommonActions.reset({
                index: 0,
                routes: [{ name: 'Home' }],
              })
            );
            setFullScreenLoading(false);
          }, 500);
          
          return; // Exit early after successful login
        }

        showPopup("Not authorized with current role" || 'Unknown error');
      }

      if (Array.isArray(data) && data.length > 1) {
        setMultipleUsers(data);
        setShowUserCard(true);
        return;
      }

      showPopup('Unknown error');
    } catch (error) {
      console.error('Login error:', error);
      showPopup('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleUserSelect = async (user) => {
    setShowUserCard(false);
    await handleLogin(user);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerContainer}>
        <Image
          source={technicianImage}
          style={styles.imageBackground}
          resizeMode="contain"
        />
      </View>

      <View style={styles.logoContainer}>
        <Image
          source={{ uri: 'https://factech.co.in/fronts/images/Final_Logo_grey.png' }}
          style={styles.logoImage}
          resizeMode="contain"
        />
      </View>

      <View style={styles.formContainer}>
        <TouchableOpacity onPress={() => navigation.navigate('OtpLogin')} style={styles.otpLoginLink}>
          <Text style={styles.otpLinkText}>Login with OTP</Text>
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          placeholder="Email Or Phone Number"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity
          style={[styles.loginButton, loading && styles.loginButtonDisabled]}
          onPress={handleLogin}
          disabled={loading}
        >
          <Text style={styles.loginButtonText}>{loading ? 'Logging in...' : 'Login'}</Text>
        </TouchableOpacity>

        <Text className='text-gray-500 text-center mt-10'>{APP_VERSION}</Text>
      </View>

      {Platform.OS === "ios" && (
        <View style={styles.bottomLinksContainer}>
          <TouchableOpacity onPress={() => Linking.openURL('http://app.factech.co.in/login')}>
            <Text style={styles.bottomLinkText}>Sign Up</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => Linking.openURL('https://factech.co.in/contact-us?from=ios-technician&refer=signup')}>
            <Text style={styles.bottomLinkText}>Contact Us</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* NEW: Full-screen loading overlay */}
      {fullScreenLoading && (
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#1996D3" />
            <Text style={styles.loadingText}>Logging you in...</Text>
          </View>
        </View>
      )}

      <DynamicPopup
        visible={popupVisible}
        message={popupMessage}
        onClose={() => setPopupVisible(false)}
        type={warningType}
        onOk={() => setPopupVisible(false)}
      />

      {showUserCard && (
        <UserCard
          visible={showUserCard}
          onClose={() => setShowUserCard(false)}
          users={multipleUsers}
          onSelectUser={handleUserSelect}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  headerContainer: {
    height: '30%',
    borderBottomLeftRadius: 200,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#1996D3',
  },
  imageBackground: {
    position: 'relative',
    left: 140,
    height: '100%',
    width: '80%',
  },
  logoContainer: {
    height: '10%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoImage: {
    width: 120,
    height: 40,
  },
  formContainer: {
    width: '100%',
    height: '50%',
    alignItems: 'center',
    justifyContent: 'start',
    paddingHorizontal: 20,
  },
  bottomLinksContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 'auto',
    paddingBottom: 20,
  },
  bottomLinkText: {
    color: '#1996D3',
    fontWeight: '600',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  otpLoginLink: {
    borderRadius: 10,
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  otpLinkText: {
    textDecorationLine: "underline",
    color: '#074B7C',
    fontWeight: 'bold',
    fontSize: 16,
  },
  input: {
    width: Platform.OS === 'ios' ? '85%' : '100%',
    color: '#074B7C',
    padding: 12,
    marginBottom: 16,
    borderColor: '#1996D3',
    borderWidth: 1,
    borderRadius: 12,
    backgroundColor: 'white',
  },
  loginButton: {
    width: Platform.OS === 'ios' ? '80%' : '100%',
    padding: 14,
    backgroundColor: '#074B7C',
    borderRadius: 12,
    marginBottom: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginButtonDisabled: {
    backgroundColor: '#074B7C',
  },
  loginButtonText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '600',
    fontSize: 16,
  },
  // NEW: Loading overlay styles
  loadingOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    zIndex: 9999,
  },
  loadingContainer: {
    backgroundColor: 'white',
    padding: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 150,
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#074B7C',
    fontWeight: '600',
  },
});

export default NewLoginScreen;
