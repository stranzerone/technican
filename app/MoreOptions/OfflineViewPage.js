import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  StyleSheet,
} from 'react-native';
import { styled } from 'nativewind';

const StyledView = styled(View);
const StyledText = styled(Text);
const StyledTouchableOpacity = styled(TouchableOpacity);

const ModernOfflineUI = () => {
  const [isFetching, setIsFetching] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [fetchedCount, setFetchedCount] = useState(0);
  const [lastFetched, setLastFetched] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [uploadQueue, setUploadQueue] = useState(0);

  // Animation values
  const fillAnim = useRef(new Animated.Value(0)).current;
  const wave1 = useRef(new Animated.Value(0)).current;
  const wave2 = useRef(new Animated.Value(0)).current;
  const wave3 = useRef(new Animated.Value(0)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;
  const countAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const cardAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Floating animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 3000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Glow pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  useEffect(() => {
    if (isFetching) {
      const waveAnimation = (animValue, delay) => {
        return Animated.loop(
          Animated.sequence([
            Animated.delay(delay),
            Animated.timing(animValue, {
              toValue: 1,
              duration: 1500,
              useNativeDriver: false,
            }),
            Animated.timing(animValue, {
              toValue: 0,
              duration: 1500,
              useNativeDriver: false,
            }),
          ])
        );
      };

      const wave1Loop = waveAnimation(wave1, 0);
      const wave2Loop = waveAnimation(wave2, 500);
      const wave3Loop = waveAnimation(wave3, 1000);

      wave1Loop.start();
      wave2Loop.start();
      wave3Loop.start();

      Animated.timing(countAnim, {
        toValue: 50,
        duration: 3000,
        useNativeDriver: false,
      }).start();

      Animated.timing(fillAnim, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: false,
      }).start(() => {
        wave1Loop.stop();
        wave2Loop.stop();
        wave3Loop.stop();

        setIsComplete(true);
        setIsFetching(false);
        setFetchedCount(50);

        const now = new Date();
        setLastFetched(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }));
        setLastUpdated(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }));
        setUploadQueue(5);

        // Animate cards appearing
        Animated.spring(cardAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }).start();
      });
    }
  }, [isFetching]);

  const handleFetchData = () => {
    if (!isFetching && !isComplete) {
      setIsFetching(true);
      fillAnim.setValue(0);
      countAnim.setValue(0);
    }
  };

  const handleReset = () => {
    Animated.parallel([
      Animated.timing(fillAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: false,
      }),
      Animated.timing(cardAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setIsComplete(false);
      setFetchedCount(0);
      setLastFetched(null);
      setLastUpdated(null);
      setUploadQueue(0);
      wave1.setValue(0);
      wave2.setValue(0);
      wave3.setValue(0);
      countAnim.setValue(0);
    });
  };

  const fillHeight = fillAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 160],
  });

  const floatTranslate = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -10],
  });

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.8],
  });

  return (
    <StyledView className="flex-1 bg-[#0a0a0a]">
      <StyledView className="flex-1 p-6">
        {/* Header with modern typography */}
        <StyledView className="mt-12 mb-8">
          <StyledText className="text-white text-4xl font-black tracking-tight">
            Offline
          </StyledText>
          <StyledText className="text-gray-400 text-lg font-light mt-1">
            Sync your workspace
          </StyledText>
        </StyledView>

        {/* Modern Circular Button with Glassmorphism */}
        <StyledView className="items-center justify-center mb-10">
          <Animated.View
            style={[
              styles.glowContainer,
              {
                opacity: glowOpacity,
                transform: [{ translateY: floatTranslate }],
              },
            ]}
          >
            <View style={styles.glow} />
          </Animated.View>

          <StyledTouchableOpacity
            onPress={isComplete ? handleReset : handleFetchData}
            disabled={isFetching}
            activeOpacity={0.9}
          >
            <Animated.View
              style={[
                styles.modernButton,
                {
                  transform: [{ translateY: floatTranslate }],
                },
              ]}
            >
              {/* Glassmorphic overlay */}
              <View style={styles.glassOverlay}>
                <View style={styles.innerGlass} />
              </View>

              {/* Water fill */}
              <View style={styles.waterContainer}>
                <Animated.View
                  style={[
                    styles.waterFill,
                    { height: fillHeight },
                  ]}
                >
                  {isFetching && (
                    <>
                      <Animated.View
                        style={[
                          styles.modernWave,
                          {
                            opacity: wave1.interpolate({
                              inputRange: [0, 0.5, 1],
                              outputRange: [0.4, 0.7, 0.4],
                            }),
                            bottom: wave1.interpolate({
                              inputRange: [0, 1],
                              outputRange: [0, 20],
                            }),
                          },
                        ]}
                      />
                      <Animated.View
                        style={[
                          styles.modernWave,
                          {
                            opacity: wave2.interpolate({
                              inputRange: [0, 0.5, 1],
                              outputRange: [0.3, 0.6, 0.3],
                            }),
                            bottom: wave2.interpolate({
                              inputRange: [0, 1],
                              outputRange: [0, 15],
                            }),
                          },
                        ]}
                      />
                    </>
                  )}
                </Animated.View>
              </View>

              {/* Content */}
              <View style={styles.buttonContent}>
                <Text style={styles.modernIcon}>
                  {isComplete ? '✓' : '↓'}
                </Text>
                <Text style={styles.modernButtonText}>
                  {isComplete ? 'Refresh' : isFetching ? 'Syncing...' : 'Sync Data'}
                </Text>
              </View>
            </Animated.View>
          </StyledTouchableOpacity>

          {/* Animated counter */}
          {isFetching && (
            <Animated.View style={{ marginTop: 24 }}>
              <StyledText className="text-cyan-400 text-sm font-medium text-center">
                Fetching work orders...
              </StyledText>
              <Animated.Text
                style={{
                  color: '#fff',
                  fontSize: 32,
                  fontWeight: '800',
                  textAlign: 'center',
                  marginTop: 8,
                }}
              >
                {countAnim.interpolate({
                  inputRange: [0, 50],
                  outputRange: [0, 50],
                  extrapolate: 'clamp',
                }).interpolate((value) => Math.round(value))}
              </Animated.Text>
            </Animated.View>
          )}

          {isComplete && !isFetching && (
            <StyledView className="mt-6 items-center">
              <StyledText className="text-cyan-400 text-sm font-medium">
                Work Orders Ready
              </StyledText>
              <StyledText className="text-white text-4xl font-black mt-2">
                {fetchedCount}
              </StyledText>
            </StyledView>
          )}
        </StyledView>

        {/* Modern Stats Cards with Glassmorphism */}
        {isComplete && (
          <Animated.View
            style={{
              opacity: cardAnim,
              transform: [
                {
                  translateY: cardAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [50, 0],
                  }),
                },
              ],
            }}
          >
            <StyledView className="mb-6">
              {/* Time Cards Row */}
              <StyledView className="flex-row mb-4">
                <View style={[styles.glassCard, { marginRight: 8, flex: 1 }]}>
                  <Text style={styles.cardLabel}>Last Fetched</Text>
                  <Text style={styles.cardValue}>{lastFetched}</Text>
                  <View style={styles.cardAccent} />
                </View>

                <View style={[styles.glassCard, { marginLeft: 8, flex: 1 }]}>
                  <Text style={styles.cardLabel}>Last Updated</Text>
                  <Text style={styles.cardValue}>{lastUpdated}</Text>
                  <View style={styles.cardAccent} />
                </View>
              </StyledView>

              {/* Upload Queue Card */}
              <View style={[styles.glassCard, styles.queueCard]}>
                <View style={styles.queueContent}>
                  <View>
                    <Text style={styles.cardLabel}>Upload Queue</Text>
                    <Text style={[styles.cardValue, { fontSize: 36 }]}>
                      {uploadQueue}
                    </Text>
                  </View>
                  <View style={styles.queueIcon}>
                    <Text style={{ fontSize: 28, color: '#fff' }}>↑</Text>
                  </View>
                </View>
                <View style={[styles.cardAccent, { backgroundColor: '#f59e0b' }]} />
              </View>
            </StyledView>
          </Animated.View>
        )}

        {/* Modern Steps with Bento Grid Style */}
        <StyledView>
          <StyledText className="text-white text-xl font-bold mb-4">
            Quick Start
          </StyledText>

          <View style={styles.stepsContainer}>
            {[
              { num: '1', text: 'Go offline or poor connectivity', color: '#06b6d4' },
              { num: '2', text: 'Scan QR code to access', color: '#8b5cf6' },
              { num: '3', text: 'Complete checklists anywhere', color: '#10b981' },
              { num: '4', text: 'Auto-sync when online', color: '#f59e0b' },
            ].map((step, index) => (
              <View key={index} style={[styles.stepCard, { borderLeftColor: step.color }]}>
                <View style={[styles.stepNumber, { backgroundColor: step.color }]}>
                  <Text style={styles.stepNumberText}>{step.num}</Text>
                </View>
                <Text style={styles.stepText}>{step.text}</Text>
              </View>
            ))}
          </View>
        </StyledView>
      </StyledView>
    </StyledView>
  );
};

const styles = StyleSheet.create({
  glowContainer: {
    position: 'absolute',
    width: 200,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  glow: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#8b5cf6',
    shadowColor: '#8b5cf6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 40,
    elevation: 20,
  },
  modernButton: {
    width: 160,
    height: 160,
    borderRadius: 80,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  glassOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    borderRadius: 80,
    overflow: 'hidden',
  },
  innerGlass: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
  },
  waterContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '100%',
    justifyContent: 'flex-end',
  },
  waterFill: {
    width: '100%',
    backgroundColor: 'rgba(139, 92, 246, 0.6)',
    position: 'relative',
  },
  modernWave: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 25,
    backgroundColor: 'rgba(167, 139, 250, 0.5)',
    borderTopLeftRadius: 80,
    borderTopRightRadius: 80,
  },
  buttonContent: {
    zIndex: 10,
    alignItems: 'center',
  },
  modernIcon: {
    fontSize: 40,
    color: '#ffffff',
    fontWeight: '300',
    marginBottom: 4,
  },
  modernButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  glassCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    position: 'relative',
    overflow: 'hidden',
  },
  cardLabel: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.6)',
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  cardValue: {
    fontSize: 24,
    color: '#ffffff',
    fontWeight: '800',
  },
  cardAccent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: '#06b6d4',
  },
  queueCard: {
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  queueContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  queueIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  stepsContainer: {
    gap: 12,
  },
  stepCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stepNumberText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  stepText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 13,
    fontWeight: '500',
    flex: 1,
  },
});

export default ModernOfflineUI;
