import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import useConvertToIST from '../TimeConvertot/ConvertUtcToIst';
import { usePermissions } from '../GlobalVariables/PermissionsContext';

const NotificationCard = ({ message, createdAt }) => {
  const { nightMode } = usePermissions();
  
  const colors = {
    background: nightMode ? '#1a1a1a' : '#ffffff',
    message: nightMode ? '#f5f5f5' : '#1f2937',
    timestamp: nightMode ? '#9ca3af' : '#6b7280',
    border: nightMode ? '#374151' : '#e5e7eb',
    shadow: nightMode ? '#000000' : '#0000001a',
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.card, { 
        backgroundColor: colors.background,
        borderColor: colors.border,
        shadowColor: colors.shadow,
      }]}>
        <Text style={[styles.message, { color: colors.message }]}>
          {message}
        </Text>
        <Text style={[styles.timestamp, { color: colors.timestamp }]}>
          {useConvertToIST(createdAt)}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  card: {
    borderRadius: 12,
    padding: 16,
    marginVertical: 4,
    borderWidth: 1,
    
    // iOS shadow
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    
    // Android shadow
    elevation: 3,
  },
  message: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '500',
    marginBottom: 8,
    letterSpacing: 0.2,
  },
  timestamp: {
    fontSize: 12,
    fontWeight: '400',
    alignSelf: 'flex-end',
    opacity: 0.8,
    letterSpacing: 0.3,
  },
});

export default NotificationCard;