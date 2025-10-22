import React, { useState, useRef } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Dimensions, Animated } from 'react-native';
import { usePermissions } from '../GlobalVariables/PermissionsContext';
import MarkAttendance from './MarkAttendance';
import MyAttendance from './MyAttandance';
import PagerView from 'react-native-pager-view';

const { width } = Dimensions.get('window');

const AttendanceScreen = () => {
  const [activeTab, setActiveTab] = useState(0);
  const { nightMode } = usePermissions();
  const pagerRef = useRef(null);
  const indicatorPosition = useRef(new Animated.Value(0)).current;
  const styles = getStyles(nightMode);

  const handlePageSelected = (e) => {
    const position = e.nativeEvent.position;
    setActiveTab(position);
  };

  const handlePageScroll = (e) => {
    const offset = e.nativeEvent.offset;
    const position = e.nativeEvent.position;
    const animatedValue = position + offset;
    
    Animated.timing(indicatorPosition, {
      toValue: animatedValue * (width / 2),
      duration: 0,
      useNativeDriver: false,
    }).start();
  };

  const handleTabPress = (index) => {
    setActiveTab(index);
    pagerRef.current?.setPage(index);
  };

  return (
    <View style={styles.container}>
      {/* Sliding Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 0 && styles.activeTab]}
          onPress={() => handleTabPress(0)}
        >
          <Text style={[styles.tabText, activeTab === 0 && styles.activeTabText]}>
            Mark Attendance
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 1 && styles.activeTab]}
          onPress={() => handleTabPress(1)}
        >
          <Text style={[styles.tabText, activeTab === 1 && styles.activeTabText]}>
            My Attendance
          </Text>
        </TouchableOpacity>
      </View>

      {/* Active Indicator */}
      <View style={styles.indicatorContainer}>
        <Animated.View 
          style={[
            styles.indicator, 
            { 
              left: indicatorPosition,
            }
          ]} 
        />
      </View>

      {/* Swipeable Content */}
      <PagerView
        ref={pagerRef}
        style={styles.pagerView}
        initialPage={0}
        onPageSelected={handlePageSelected}
        onPageScroll={handlePageScroll}
      >
        <View key="1" style={styles.page}>
          <MarkAttendance />
        </View>
        <View key="2" style={styles.page}>
          <MyAttendance />
        </View>
      </PagerView>
    </View>
  );
};

const getStyles = (nightMode) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: nightMode ? '#1a1a1a' : '#fff',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: nightMode ? '#2d2d2d' : '#f8f9fa',
    paddingTop: 10,
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: 'transparent',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
    color: nightMode ? '#a0a0a0' : '#6c757d',
  },
  activeTabText: {
    color: nightMode ? '#5E9EFF' : '#5F259F',
  },
  indicatorContainer: {
    height: 3,
    backgroundColor: nightMode ? '#2d2d2d' : '#f8f9fa',
    position: 'relative',
  },
  indicator: {
    position: 'absolute',
    height: 3,
    width: width / 2,
    backgroundColor: nightMode ? '#5E9EFF' : '#5F259F',
  },
  pagerView: {
    flex: 1,
  },
  page: {
    flex: 1,
  },
});

export default AttendanceScreen;
