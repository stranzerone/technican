import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';

const OfflineSection = ({ theme, isDarkMode, onGetCachePress, onSyncUploadPress }) => {
  return (
    <View style={{ marginTop: 24 }}>
      <Text style={{
        color: theme.textSecondary,
        fontSize: 13,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginHorizontal: 16,
        marginBottom: 8,
      }}>
        Offline Section
      </Text>

      <View style={{
        backgroundColor: theme.cardBackground,
        marginHorizontal: 16,
        borderRadius: 12,
        padding: 12,
        shadowColor: theme.shadowColor,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: isDarkMode ? 0.3 : 0.05,
        shadowRadius: 4,
        elevation: 2,
      }}>
        <View style={{ flexDirection: 'column' }}>
          <Pressable
            onPress={onGetCachePress}
            style={({ pressed }) => ({
              backgroundColor: isDarkMode ? '#1C1C1E' : '#FFFFFF',
              borderWidth: 1,
              borderColor: theme.separatorColor || '#E5E5EA',
              borderRadius: 10,
              paddingVertical: 10,
              paddingHorizontal: 12,
              marginBottom: 10,
              transform: [{ scale: pressed ? 0.98 : 1 }],
              shadowColor: theme.shadowColor,
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: isDarkMode ? 0.2 : 0.05,
              shadowRadius: 4,
              elevation: 2,
            })}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Feather name="download" size={16} color={theme.primaryColor} />
                <Text style={{ color: theme.textPrimary, fontSize: 13, fontWeight: '600', marginLeft: 8 }}>
                  Get Offline Cache
                </Text>
              </View>
              <Feather name="chevron-right" size={16} color={theme.textSecondary} />
            </View>
          </Pressable>

          <Pressable
            onPress={onSyncUploadPress}
            style={({ pressed }) => ({
              backgroundColor: isDarkMode ? '#1C1C1E' : '#FFFFFF',
              borderWidth: 1,
              borderColor: theme.separatorColor || '#E5E5EA',
              borderRadius: 10,
              paddingVertical: 10,
              paddingHorizontal: 12,
              transform: [{ scale: pressed ? 0.98 : 1 }],
              shadowColor: theme.shadowColor,
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: isDarkMode ? 0.2 : 0.05,
              shadowRadius: 4,
              elevation: 2,
            })}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Feather name="upload" size={16} color={theme.primaryColor} />
                <Text style={{ color: theme.textPrimary, fontSize: 13, fontWeight: '600', marginLeft: 8 }}>
                  Sync Uploads
                </Text>
              </View>
              <Feather name="chevron-right" size={16} color={theme.textSecondary} />
            </View>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

export default OfflineSection;


