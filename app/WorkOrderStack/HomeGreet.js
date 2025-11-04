import React, { useEffect, useState } from "react";
import { View, Text, Pressable, Animated } from "react-native";
import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo from '@react-native-community/netinfo';
import { useNavigation } from "@react-navigation/native";

const OfflineSyncCard = ({
  theme,
  isDarkMode,
  syncStatus,
  queueLenghtFile,
  cloudAnimation,
  rotateInterpolate,
  refreshing,
  fetchingOffline,
  syncTime,
  tickAnimation,
  pulseAnimation,
  cloudTranslateY,
  cloudOpacity,
  isOfflineEnabled = true,
  onEnableOffline,
  count,
  syncQueues,
}) => {
  const [offline,setIsoffline]  = useState(false)
  const handleEnableOffline = () => {
    if (onEnableOffline) {
      onEnableOffline();
    }
  };

const navigation = useNavigation();

  const navigateToSyncScreen = () => {
navigation.navigate("More", {
  screen: "MoreScreen",
  params: { section: "offline" },
});
  }

  const [user,setUser]  = useState()
 useEffect(() => {
  
    const fetchUser = async () => {
      try {
        
        const userData = await AsyncStorage.getItem('userInfo');
        if (userData) {
          const user = JSON.parse(userData);
          setUser(user.data);
        }
      } catch (error) {
        console.error('Error fetching user:', error);
      }
    };
    fetchUser();
  }, []);

useEffect(() => {
  const unsubscribe = NetInfo.addEventListener(state => {
    const isNowOnline = state.isConnected;
    setIsoffline(!isNowOnline)
    // 👉 do whatever you need when network status changes
  });

  return () => {
    unsubscribe(); // cleanup when component unmounts
  };
}, []);
  return (
    <View
      style={{
        backgroundColor: theme.primaryColor,
        borderRadius: 12,
        padding: 14,
        marginVertical: 10,
        shadowColor: theme.shadowColor,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: isDarkMode ? 0.3 : 0.2,
        shadowRadius: 6,
        elevation: 4,
        borderWidth: 1,
        borderColor: "rgba(255, 255, 255, 0.1)",
      }}
    >
      {/* Header Section */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 8,
        }}
      >
        <View>
        <Text
  style={{
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 2,
  }}
>
  Hii {user?.name?.length > 20 ? user.name.slice(0, 20) + '...' : user?.name}! 👋
</Text>

    
        </View>
  
        {/* Action Button */}
   { offline ?
        <View className="bg-red-500  rounded px-2">
          <Text style={{fontSize:11}} className=' font-bold text-white'>Offline</Text>
        </View>
        :
  <Pressable
  onPress={isOfflineEnabled ? navigateToSyncScreen : handleEnableOffline}
  disabled={fetchingOffline || offline}
  style={({ pressed }) => ({
    opacity: pressed || fetchingOffline ? 0.7 : 1,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    paddingVertical: 5,
    paddingHorizontal: 14,
    borderRadius: 25,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
    elevation: 3, // Android shadow
  })}
>
  <Text
    style={{
      color: "#FFFFFF",
      fontSize: 10,
      fontWeight: "500",
      marginRight: 8,
    }}
  >
  { !count ? "Go Offline":"Refresh" }
  </Text>

  <Animated.View
    style={{
      transform: [
        {
          rotate:
            refreshing || fetchingOffline ? rotateInterpolate : "0deg",
        },
      ],
    }}
  >
    <Feather
      name={
        !isOfflineEnabled
          ? "wifi-off"
          : refreshing || fetchingOffline
          ? "loader"
          : "download-cloud"
      }
      size={18}
      color="#FFFFFF"
    />
  </Animated.View>
</Pressable>

        }
     
      </View>

      {/* Main Content */}
      {isOfflineEnabled ? (
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            {/* Animated Cloud Icon - Reduced size */}
            <Animated.View
              style={{
                width: 45,
                height: 45,
                borderRadius: 22.5,
                backgroundColor: "rgba(255, 255, 255, 0.2)",
                justifyContent: "center",
                alignItems: "center",
                marginRight: 14,
                borderWidth: 3,
                borderColor: "rgba(255, 255, 255, 0.5)",
                transform: [
                  {
                    scale: syncStatus || fetchingOffline ? pulseAnimation : 1,
                  },
                ],
              }}
            >
              <Animated.View
                style={{
                  transform: [
                    {
                      translateY: syncStatus || fetchingOffline ? cloudTranslateY : 0,
                    },
                  ],
                  opacity: syncStatus || fetchingOffline ? cloudOpacity : 1,
                }}
              >
                <Feather
                  name={syncStatus  ? "upload-cloud" : "cloud"}
                  size={18}
                  color="#FFFFFF"
                />
              </Animated.View>

              {/* Floating Animation Dots - Adjusted positions for smaller circle */}
              {syncStatus || fetchingOffline ? (
                <>
                  <Animated.View
                    style={{
                      position: "absolute",
                      width: 5,
                      height: 5,
                      borderRadius: 2.5,
                      backgroundColor: "#4ADE80",
                      top: 10,
                      right: 12,
                      transform: [
                        {
                          scale: cloudAnimation.interpolate({
                            inputRange: [0, 0.5, 1],
                            outputRange: [0, 1, 0],
                          }),
                        },
                      ],
                    }}
                  />
                  <Animated.View
                    style={{
                      position: "absolute",
                      width: 4,
                      height: 4,
                      borderRadius: 2,
                      backgroundColor: "#60A5FA",
                      top: 15,
                      left: 14,
                      transform: [
                        {
                          scale: cloudAnimation.interpolate({
                            inputRange: [0, 0.3, 0.7, 1],
                            outputRange: [0, 0, 1, 0],
                          }),
                        },
                      ],
                    }}
                  />
                  <Animated.View
                    style={{
                      position: "absolute",
                      width: 4,
                      height: 4,
                      borderRadius: 2,
                      backgroundColor: "#F59E0B",
                      bottom: 8,
                      right: 15,
                      transform: [
                        {
                          scale: cloudAnimation.interpolate({
                            inputRange: [0, 0.6, 1],
                            outputRange: [0, 1, 0],
                          }),
                        },
                      ],
                    }}
                  />
                </>
              ) : null}
            </Animated.View>

            {/* Status Text */}
            <View>
              <Text
                style={{
                  color: "#FFFFFF",
                  fontSize: 14,
                  fontWeight: "600",
                }}
              >
                {queueLenghtFile} items remaining
              </Text>
              <Text
                style={{
                  color: "#FFFFFF",
                  fontSize: 12,
                  opacity: 0.7,
                  marginTop: 2,
                }}
              >
                {syncStatus || fetchingOffline
                  ? queueLenghtFile === 0
                    ? "Preparing..."
                    : fetchingOffline
                    ? "Fetching..."
                    : "Syncing..."
                  : `Last: ${syncTime}`}
              </Text>
            </View>
          </View>

          {/* Status Indicator */}
          <View style={{ alignItems: "center" }}>
            {!fetchingOffline && queueLenghtFile === 0 ? (
             <Animated.View style={{ transform: [{ scale: fetchingOffline ? tickAnimation : 1 }] }}>
  <Feather name={!count ? "cloud-off" : "check-circle"} size={24} color="white" />
</Animated.View>

            ) : (
              <Animated.View
                style={{
                  transform: [
                    {
                      rotate: fetchingOffline ? rotateInterpolate : "0deg",
                    },
                  ],
                }}
              >
                <Feather
                  name={fetchingOffline ? "loader" : "clock"}
                  size={24}
                  color="#60A5FA"
                />
              </Animated.View>
            )}
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 12,
                opacity: 0.8,
                marginTop: 2,
              }}
            >
              {!count ? "Refresh": fetchingOffline
                ? "Fetching"
                : queueLenghtFile === 0
                ? "Ready"
                : "Pending"}
            </Text>
          </View>
        </View>
      ) : (
        // Offline Disabled State - Also reduced size
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <View
              style={{
                width: 45,
                height: 45,
                borderRadius: 22.5,
                backgroundColor: "rgba(239, 68, 68, 0.2)",
                justifyContent: "center",
                alignItems: "center",
                marginRight: 14,
                borderWidth: 3,
                borderColor: "#EF4444",
              }}
            >
              <Feather name="wifi-off" size={18} color="#EF4444" />
            </View>
            <View>
              <Text
                style={{
                  color: "#FFFFFF",
                  fontSize: 14,
                  fontWeight: "600",
                }}
              >
                Offline Mode Disabled
              </Text>
              <Text
                style={{
                  color: "#FFFFFF",
                  fontSize: 12,
                  opacity: 0.7,
                  marginTop: 2,
                }}
              >
                Enable to sync your data
              </Text>
            </View>
          </View>
          <View style={{ alignItems: "center" }}>
            <Feather name="alert-triangle" size={24} color="#F59E0B" />
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 12,
                opacity: 0.8,
                marginTop: 2,
              }}
            >
              Disabled
            </Text>
          </View>
        </View>
      )}
    </View>
  );
};

export default OfflineSyncCard;