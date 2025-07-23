import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import { Feather } from '@expo/vector-icons'; // Assuming Feather icons are available in Expo

// Define your theme colors
const CUSTOM_PRIMARY = "#1996D3"; // Your specified theme color

const lightTheme = {
  primaryColor: CUSTOM_PRIMARY,
  backgroundColor: "#F2F2F7", // Light background
  cardBackground: "#FFFFFF", // White card background
  textPrimary: "#000000", // Black text
  textSecondary: "#6D6D70", // Grey secondary text
  shadowColor: "#000000", // Black shadow
  statusBarStyle: "dark-content", // For light background
};

const darkTheme = {
  primaryColor: CUSTOM_PRIMARY,
  backgroundColor: "#000000", // Dark background
  cardBackground: "#1C1C1E", // Dark card background
  textPrimary: "#FFFFFF", // White text
  textSecondary: "#8E8E93", // Light grey secondary text
  shadowColor: "#FFFFFF", // White shadow for dark mode
  statusBarStyle: "light-content", // For dark background
};

// Main App component
export default function RaiseIssue() {
  // For simplicity, let's assume a static theme toggle or derive from a context
  // In a real app, you'd use Appearance.getColorScheme() or a user preference
  const [isDarkMode, setIsDarkMode] = useState(false); // You can toggle this for testing

  const theme = isDarkMode ? darkTheme : lightTheme;

  // Example state for a simple counter
  const [count, setCount] = useState(0);

  // Function to handle a button press
  const handleRaiseIssue = () => {
    alert('Navigating to Raise Issue Screen (or showing a popup)!');
    // In a real app, you would use navigation.navigate('RaiseIssueScreen');
  };

  // Set StatusBar style based on theme
  useEffect(() => {
    StatusBar.setBarStyle(theme.statusBarStyle);
    // On Android, you might also want to set the background color of the status bar
    // StatusBar.setBackgroundColor(theme.backgroundColor);
  }, [isDarkMode]);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.backgroundColor }]}>
      <StatusBar barStyle={theme.statusBarStyle} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollViewContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Section */}
        <View style={[styles.headerCard, { backgroundColor: theme.cardBackground, shadowColor: theme.shadowColor }]}>
          <Feather name="settings" size={40} color={theme.primaryColor} style={styles.headerIcon} />
          <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
            App Settings
          </Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
            Manage your application preferences
          </Text>
        </View>

        {/* Theme Toggle Example */}
        <View style={styles.sectionContainer}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            Display
          </Text>
          <View style={[styles.menuCard, { backgroundColor: theme.cardBackground, shadowColor: theme.shadowColor }]}>
            <Pressable
              style={styles.menuItem}
              onPress={() => setIsDarkMode(!isDarkMode)}
            >
              <View style={[styles.iconContainer, { backgroundColor: `${theme.primaryColor}15` }]}>
                <Feather name={isDarkMode ? "moon" : "sun"} size={18} color={theme.primaryColor} />
              </View>
              <View style={styles.menuItemContent}>
                <Text style={[styles.menuItemTitle, { color: theme.textPrimary }]}>
                  Toggle Dark Mode
                </Text>
                <Text style={[styles.menuItemSubtitle, { color: theme.textSecondary }]}>
                  Switch between light and dark themes
                </Text>
              </View>
            </Pressable>
          </View>
        </View>

        {/* Counter Example */}
        <View style={styles.sectionContainer}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            Example Feature
          </Text>
          <View style={[styles.menuCard, { backgroundColor: theme.cardBackground, shadowColor: theme.shadowColor }]}>
            <Pressable
              style={styles.menuItem}
              onPress={() => setCount(prev => prev + 1)}
            >
              <View style={[styles.iconContainer, { backgroundColor: `${theme.primaryColor}15` }]}>
                <Feather name="plus-circle" size={18} color={theme.primaryColor} />
              </View>
              <View style={styles.menuItemContent}>
                <Text style={[styles.menuItemTitle, { color: theme.textPrimary }]}>
                  Counter: {count}
                </Text>
                <Text style={[styles.menuItemSubtitle, { color: theme.textSecondary }]}>
                  Tap to increment the count
                </Text>
              </View>
            </Pressable>
          </View>
        </View>

        {/* Raise Issue Button */}
        <View style={styles.sectionContainer}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            Support
          </Text>
          <View style={[styles.menuCard, { backgroundColor: theme.cardBackground, shadowColor: theme.shadowColor }]}>
            <Pressable
              style={styles.menuItem}
              onPress={handleRaiseIssue}
            >
              <View style={[styles.iconContainer, { backgroundColor: `${theme.primaryColor}15` }]}>
                <Feather name="alert-circle" size={18} color={theme.primaryColor} />
              </View>
              <View style={styles.menuItemContent}>
                <Text style={[styles.menuItemTitle, { color: theme.textPrimary }]}>
                  Raise an Issue
                </Text>
                <Text style={[styles.menuItemSubtitle, { color: theme.textSecondary }]}>
                  Report a problem or bug in the app
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color={theme.textSecondary} />
            </Pressable>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footerContainer}>
          <Text style={[styles.footerText, { color: theme.textSecondary }]}>
            Developed with React Native & Expo
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  headerCard: {
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  headerIcon: {
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    textAlign: 'center',
  },
  sectionContainer: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginLeft: 4, // Align with card padding
  },
  menuCard: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1, // Add a separator
    borderBottomColor: '#E5E5EA', // This will be overridden by theme.separatorColor if added
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuItemContent: {
    flex: 1,
  },
  menuItemTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  menuItemSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  footerContainer: {
    alignItems: 'center',
    marginTop: 32,
  },
  footerText: {
    fontSize: 13,
  },
});
