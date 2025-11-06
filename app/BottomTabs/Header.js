import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, Alert, Platform, Animated } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import { usePermissions } from '../GlobalVariables/PermissionsContext';
import { workOrderService } from '../../services/apis/workorderApis';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDispatch } from 'react-redux';
import { clearAllTeams } from '../../utils/Slices/TeamSlice';
import { clearAllUsers } from '../../utils/Slices/UsersSlice';
import { useNavigation } from '@react-navigation/native';

const Header = ({ siteLogo, user }) => {
  const { nightMode, setNightMode } = usePermissions();
  const isDark = nightMode;
  const navigation = useNavigation();
  const dispatch = useDispatch();
  // Use refs for silent updates that don't trigger re-renders
  const userDataRef = useRef(user);
  const logoRef = useRef(siteLogo);
  // Local state for display (only updates when necessary)
  const [displayUser, setDisplayUser] = useState(user);
  const [displayLogo, setDisplayLogo] = useState(siteLogo);
  // Animated value for smooth transitions
  const fadeAnim = useRef(new Animated.Value(1)).current;

  // Ensure user object and user.name exist to prevent errors
  const userName = user?.name || "Site";

  // Silent background update function
  const silentUpdate = async () => {
    try {
      // Fetch updated user data silently
      const userInfo = await AsyncStorage.getItem('userInfo');
      
      if (userInfo) {
        const parsedUser = JSON.parse(userInfo);
        const updatedUser = parsedUser?.data;
        
        // Update ref without triggering re-render
        userDataRef.current = updatedUser;
        logoRef.current = updatedUser?.site_logo || siteLogo;
        
        // Only update display state if data actually changed
        if (updatedUser?.name !== displayUser?.name || 
            updatedUser?.site_logo !== displayLogo) {
          
          // Smooth fade transition (optional - can be removed for instant update)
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
          
          // Update display state
          setDisplayUser(updatedUser);
          setDisplayLogo(updatedUser?.site_logo || siteLogo);
        }
      }
    } catch (error) {
      console.error('Silent header update error:', error);
      // Fail silently - user shouldn't notice
    }
  };

  // Background polling effect
  useEffect(() => {
    // Initial silent update
    silentUpdate();

    // Set up polling interval for background updates (every 30 seconds)
    const intervalId = setInterval(() => {
      silentUpdate();
    }, 30000); // 30 seconds

    // Cleanup on unmount
    return () => {
      clearInterval(intervalId);
    };
  }, []); // Empty dependency array - only set up once

  // Update when props change (from parent)
  useEffect(() => {
    if (user !== displayUser) {
      userDataRef.current = user;
      setDisplayUser(user);
    }
  }, [user]);

  useEffect(() => {
    if (siteLogo !== displayLogo) {
      logoRef.current = siteLogo;
      setDisplayLogo(siteLogo);
    }
  }, [siteLogo]);

  return (
    <View style={styles.headerWrapper}>
      {/* Main Glass Background */}
      <View style={[
        styles.glassBackground,
        {
          backgroundColor: isDark 
            ? 'rgba(20, 20, 45, 0.96)' 
            : 'rgba(240, 245, 255, 0.96)'
        }
      ]} />
      
      {/* Glass overlay effect */}
      <View style={[
        styles.glassOverlay,
        {
          backgroundColor: isDark 
            ? 'rgba(100, 70, 180, 0.1)'
            : 'rgba(170, 200, 240, 0.1)'
        }
      ]} />

      {/* Subtle accent overlay */}
      <View style={[
        styles.accentOverlay,
        {
          backgroundColor: isDark 
            ? 'rgba(0, 180, 200, 0.07)'
            : 'rgba(250, 180, 190, 0.07)'
        }
      ]} />

      {/* Header Content with subtle animation */}
      <Animated.View style={[styles.headerContainer, { opacity: fadeAnim }]}>
        
        {/* Left side - Logo and App Name */}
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
            <View style={[
              styles.logoPlaceholder, 
              { 
                backgroundColor: isDark ? '#4F46E5' : '#3B82F6',
                shadowColor: isDark ? '#8B5CF6' : '#60A5FA'
              }
            ]}>
              <Text style={styles.logoText}>{userName.charAt(0).toUpperCase() || 'A'}</Text>
              <View style={[styles.logoGlow, { 
                shadowColor: isDark ? '#8B5CF6' : '#60A5FA' 
              }]} />
            </View>
          )}
          
          <View style={styles.appNameContainer}>
            <Text style={[
              styles.appName, 
              { 
                color: isDark ? '#E0E7FF' : '#111827',
                textShadowColor: isDark 
                  ? 'rgba(139, 92, 246, 0.2)' 
                  : 'rgba(59, 130, 246, 0.1)',
                textShadowOffset: { width: 0, height: 1 },
                textShadowRadius: 1
              }
            ]}>
              {userName}
            </Text>
            <View style={[
              styles.appNameUnderline,
              {
                backgroundColor: isDark ? '#8B5CF6' : '#60A5FA'
              }
            ]} />
          </View>
        </View>

        {/* Right side - User icon */}
        <View style={styles.rightSection}>
          <TouchableOpacity
            onPress={() => navigation.navigate('More')}
            style={[
              {
                width: 38,
                height: 38,
                borderRadius: 24,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: isDark ? '#374151' : '#F3F4F6',
                shadowColor: isDark ? '#000' : '#ccc',
                shadowOpacity: 0.3,
                shadowOffset: { width: 0, height: 2 },
                shadowRadius: 4,
                elevation: 3,
                position: 'relative',
              },
            ]}
          >
            <Icon name="user" size={20} color={isDark ? '#D1D5DB' : '#374151'} />
            <View
              style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                borderRadius: 999,
                backgroundColor: isDark ? '#4B5563' : '#E5E7EB',
                opacity: 0.15,
              }}
            />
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
