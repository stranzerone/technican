import React from 'react';
import { View, Text } from 'react-native';

const AccountSettingsSection = ({ section, theme, isDarkMode, renderMenuItem }) => {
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
        {section.title}
      </Text>

      <View style={{
        backgroundColor: theme.cardBackground,
        marginHorizontal: 16,
        borderRadius: 12,
        overflow: 'hidden',
        shadowColor: theme.shadowColor,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: isDarkMode ? 0.3 : 0.05,
        shadowRadius: 4,
        elevation: 2,
      }}>
        {section.items.map((item, itemIndex) =>
          renderMenuItem(item, itemIndex === section.items.length - 1)
        )}
      </View>
    </View>
  );
};

export default AccountSettingsSection;


