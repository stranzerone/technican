import  { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, Alert, Platform, Animated } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import { usePermissions } from '../GlobalVariables/PermissionsContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';

const Header = ({ user }) => {
  const { nightMode, setNightMode } = usePermissions();
  const [siteLogo, setSiteLogo] = useState('');
  const [isLoading, setIsLoading] = useState(true); // Add loading state
  const isDark = nightMode;
  const navigation = useNavigation();
  const dispatch = useDispatch();
  
  const userDataRef = useRef(user);
  const logoRef = useRef(siteLogo);
  const [displayUser, setDisplayUser] = useState(user);
  const [displayLogo, setDisplayLogo] = useState(siteLogo);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const userName = user?.name || "Site";

  // Single consolidated useEffect for initial load
  useEffect(() => {
    const fetchLogoAndData = async () => {
      try {
        setIsLoading(true);
        const societyString = await AsyncStorage.getItem('userInfo');
        
        if (societyString) {
          const societyData = JSON.parse(societyString);
          const parsedData = JSON.parse(societyData?.data?.society?.data);
          
          if (parsedData?.logo) {
            setSiteLogo(parsedData.logo);
            setDisplayLogo(parsedData.logo);
            logoRef.current = parsedData.logo;
          }
        }
      } catch (error) {
        console.log('Error fetching logo and data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchLogoAndData();
  }, []); // Only run on mount

  // Silent background update function
  const silentUpdate = async () => {
    try {
      const userInfo = await AsyncStorage.getItem('userInfo');
      
      if (userInfo) {
        const parsedUser = JSON.parse(userInfo);
        const updatedUser = parsedUser?.data;
        const societyData = parsedUser?.data?.society?.data 
          ? JSON.parse(parsedUser.data.society.data) 
          : null;
        const updatedLogo = societyData?.logo || '';
        
        userDataRef.current = updatedUser;
        logoRef.current = updatedLogo;
        
        if (updatedUser?.name !== displayUser?.name || updatedLogo !== displayLogo) {
          Animated.sequence([
            Animated.timing(fadeAnim, {
              toValue: 0.95,
              duration: 100,
              useNativeDriver: true,
            }),
            Animated.timing(fadeAnim, {
              toValue: 1,
              duration: 100,
              useNativeDriver: true,
            })
          ]).start();
          
          setDisplayUser(updatedUser);
          setDisplayLogo(updatedLogo);
          setSiteLogo(updatedLogo);
        }
      }
    } catch (error) {
      console.error('Silent header update error:', error);
    }
  };

  // Background polling effect
  useEffect(() => {
    const intervalId = setInterval(() => {
      silentUpdate();
    }, 30000);

    return () => {
      clearInterval(intervalId);
    };
  }, [displayUser, displayLogo]); // Add dependencies

  // Sync with prop changes
  useEffect(() => {
    if (user !== displayUser) {
      userDataRef.current = user;
      setDisplayUser(user);
    }
  }, [user]);

  // Remove the duplicate siteLogo useEffect - it's redundant

  return (
    <View style={styles.headerWrapper}>
      {/* Rest of your JSX remains the same */}
      <View style={[styles.glassBackground, {
        backgroundColor: isDark ? 'rgba(20, 20, 45, 0.96)' : 'rgba(240, 245, 255, 0.96)'
      }]} />
      
      <View style={[styles.glassOverlay, {
        backgroundColor: isDark ? 'rgba(100, 70, 180, 0.1)' : 'rgba(170, 200, 240, 0.1)'
      }]} />

      <View style={[styles.accentOverlay, {
        backgroundColor: isDark ? 'rgba(0, 180, 200, 0.07)' : 'rgba(250, 180, 190, 0.07)'
      }]} />

      <Animated.View style={[styles.headerContainer, { opacity: fadeAnim }]}>
        <View style={styles.leftSection}>
          {displayLogo ? (
            <View style={styles.logoContainer}>
              <Image
                source={{ uri: displayLogo }}
                style={styles.logo}
                resizeMode="contain"
              />
              <View style={[styles.logoGlow, { 
                shadowColor: isDark ? '#8B5CF6' : '#60A5FA'
              }]} />
            </View>
          ) : (
            <View style={[styles.logoPlaceholder, { 
              backgroundColor: isDark ? '#4F46E5' : '#3B82F6',
              shadowColor: isDark ? '#8B5CF6' : '#60A5FA'
            }]}>
              <Text style={styles.logoText}>{userName.charAt(0).toUpperCase() || 'A'}</Text>
              <View style={[styles.logoGlow, { 
                shadowColor: isDark ? '#8B5CF6' : '#60A5FA' 
              }]} />
            </View>
          )}
          
          <View style={styles.appNameContainer}>
            <Text style={[styles.appName, { 
              color: isDark ? '#E0E7FF' : '#111827',
              textShadowColor: isDark ? 'rgba(139, 92, 246, 0.2)' : 'rgba(59, 130, 246, 0.1)',
              textShadowOffset: { width: 0, height: 1 },
              textShadowRadius: 1
            }]}>
              {userName}
            </Text>
            <View style={[styles.appNameUnderline, {
              backgroundColor: isDark ? '#8B5CF6' : '#60A5FA'
            }]} />
          </View>
        </View>

        <View style={styles.rightSection}>
          <TouchableOpacity
            onPress={() => navigation.navigate('More')}
            style={[{
              width: 38, height: 38, borderRadius: 24,
              alignItems: 'center', justifyContent: 'center',
              backgroundColor: isDark ? '#374151' : '#F3F4F6',
              shadowColor: isDark ? '#000' : '#ccc',
              shadowOpacity: 0.3, shadowOffset: { width: 0, height: 2 },
              shadowRadius: 4, elevation: 3, position: 'relative',
            }]}>
            <Icon name="user" size={20} color={isDark ? '#D1D5DB' : '#374151'} />
            <View style={{
              position: 'absolute', width: '100%', height: '100%',
              borderRadius: 999, backgroundColor: isDark ? '#4B5563' : '#E5E7EB',
              opacity: 0.15,
            }} />
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
};


const styles = StyleSheet.create({
  headerWrapper: {
    position: 'relative',
    height: Platform.OS === 'ios' ? 60 : 64,
    paddingTop: Platform.OS === 'ios' ? 4 : 0,
  },
  glassBackground: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    zIndex: 1,
  },
  glassOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    zIndex: 2,
  },
  accentOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    zIndex: 3,
  },
  headerContainer: {
    position: 'relative',
    zIndex: 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: '100%',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(156, 163, 175, 0.15)',
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  logoContainer: {
    position: 'relative',
  },
  logo: {
    width: 38,
    height: 38,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  logoPlaceholder: {
    width: 38,
    height: 38,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  logoGlow: {
    position: 'absolute',
    top: -2, left: -2, right: -2, bottom: -2,
    borderRadius: 10,
    opacity: 0.4,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
    zIndex: -1,
  },
  logoText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  appNameContainer: {
    marginLeft: 12,
    position: 'relative',
    flexShrink: 1,
  },
  appName: {
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: 0.25,
  },
  appNameUnderline: {
    position: 'absolute',
    bottom: -3,
    left: 0,
    height: 2,
    width: '50%',
    borderRadius: 1,
    opacity: 0.7,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
});

export default Header;
