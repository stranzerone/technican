import React from "react";
import { View, Text, Image } from "react-native";

const ProfileCard = ({ userData, theme, isDarkMode }) => {
  return (
    <View style={{
      backgroundColor: theme.cardBackground,
      marginHorizontal: 16,
      marginTop: 16,
      borderRadius: 16,
      padding: 24,
      shadowColor: theme.shadowColor,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: isDarkMode ? 0.3 : 0.15,
      shadowRadius: 8,
      elevation: 6,
    }}>
      <View style={{ alignItems: "center", marginBottom: 20 }}>
        <View style={{
          width: 100,
          height: 100,
          borderRadius: 50,
          backgroundColor: userData.profileImage ? "transparent" : theme.primaryColor,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 16,
          shadowColor: theme.shadowColor,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.2,
          shadowRadius: 6,
          elevation: 4,
        }}>
          {userData.profileImage ? (
            <Image
              source={{ uri: userData.profileImage }}
              style={{ width: 100, height: 100, borderRadius: 50 }}
            />
          ) : (
            // Fallback glyph
            <Text style={{ color: "#FFFFFF", fontSize: 40, fontWeight: "700" }}>
              {userData?.name ? String(userData.name).charAt(0).toUpperCase() : "U"}
            </Text>
          )}
        </View>

        <Text style={{
          color: theme.textPrimary,
          fontSize: 24,
          fontWeight: "700",
          marginBottom: 4,
        }}>
          {userData.name}
        </Text>

        <Text style={{
          color: theme.textSecondary,
          fontSize: 16,
          marginBottom: 2,
        }}>
          {userData.technicianId}
        </Text>

        <Text style={{
          color: theme.textSecondary,
          fontSize: 14,
        }}>
          {userData.department}
        </Text>
      </View>
    </View>
  );
};

export default ProfileCard;


