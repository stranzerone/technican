import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  Dimensions,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { usePermissions } from '../GlobalVariables/PermissionsContext';

const { width, height } = Dimensions.get('window');

const lightTheme = {
  overlayBackground: '#F0F2F5',
  skeletonBaseColor: '#E0E0E0',
  skeletonHighlightColor: '#F5F5F5',
  loadingText: '#6D6D70',
  statusBarStyle: 'dark-content',
};

const darkTheme = {
  overlayBackground: '#282C34',
  skeletonBaseColor: '#3A3F47',
  skeletonHighlightColor: '#4A5059',
  loadingText: '#8E8E93',
  statusBarStyle: 'light-content',
};

const ITEM_HEIGHT = 120;
const ITEM_MARGIN_BOTTOM = 15;

const SHIMMER_DURATION = 1500;
const SHIMMER_WIDTH_RATIO = 0.6;
const SHIMMER_START_X = -width * SHIMMER_WIDTH_RATIO;
const SHIMMER_END_X = width;

export default function LazyLoadingPage() {
  const { nightMode } = usePermissions();
  const theme = nightMode ? darkTheme : lightTheme;

  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    StatusBar.setBarStyle(theme.statusBarStyle);

    Animated.loop(
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: SHIMMER_DURATION,
        useNativeDriver: true,
      })
    ).start();

    return () => {
      shimmerAnim.stopAnimation();
    };
  }, [nightMode]);

  const shimmerTranslateX = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [SHIMMER_START_X, SHIMMER_END_X],
  });

  const renderSkeletonCard = (key) => (
    <View
      key={key}
      style={[
        styles.skeletonCard,
        {
          backgroundColor: theme.skeletonBaseColor,
        },
      ]}
    >
      <Animated.View
        style={[
          styles.shimmerOverlay,
          {
            transform: [{ translateX: shimmerTranslateX }],
            width: width * SHIMMER_WIDTH_RATIO,
          },
        ]}
      >
        <LinearGradient
          colors={[
            'transparent',
            theme.skeletonHighlightColor,
            'transparent',
          ]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.overlayBackground }]}>
      <StatusBar barStyle={theme.statusBarStyle} />
      <View style={styles.contentWrapper}>
        {[0, 1, 2, 3, 4,5,6].map(renderSkeletonCard)}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9999,
  },
  contentWrapper: {
    marginVertical: 20,
    alignSelf: 'center',
width: '100%',
paddingHorizontal: 10,
    borderRadius: 8,
    overflow: 'hidden',
    padding: 10,
  },
  skeletonCard: {
    height: ITEM_HEIGHT,
    marginBottom: ITEM_MARGIN_BOTTOM,
    borderRadius: 6,
    overflow: 'hidden',
    position: 'relative',
  },
  shimmerOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
});
