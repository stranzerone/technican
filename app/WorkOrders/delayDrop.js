import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  Pressable,
  ScrollView,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";

const DROPDOWN_OPTIONS = ["All", "Delayed", "Non Delayed"];

const CustomDropdown = ({
  nightMode = false,
  visible = false,
  selectedValue,
  onSelect,
  onClose,
  dropdownPos = { top: 200, left: 10, width: 180 },
}) => {
  const borderColor = nightMode ? "#374151" : "#CBD5E1";
  const highlightColor = nightMode ? "#10B981" : "#059669";
  const iconColor = nightMode ? "#94A3B8" : "#1E293B";
  const textColor = nightMode ? "#fff" : "#222";

  return (
    <Modal visible={visible} transparent animationType="fade">
      <Pressable style={{ flex: 1 }} onPress={onClose}>
        <View
          style={{
            position: "absolute",
            top: dropdownPos.top,
            left: dropdownPos.left,
            width: dropdownPos.width,
            maxHeight: 280,
            backgroundColor: nightMode ? "#1C1C1E" : "#FFFFFF",
            borderRadius: 10,
            borderWidth: 1,
            borderColor,
            elevation: 10,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.15,
            shadowRadius: 8,
            overflow: "hidden",
          }}
        >
          <ScrollView nestedScrollEnabled>
            {DROPDOWN_OPTIONS.map((option, index) => {
              const selected = selectedValue === option;
              return (
                <TouchableOpacity
                  key={`${option}-${index}`}
                  onPress={() => {
                    onSelect(option);
                    onClose();
                  }}
                  style={{
                    paddingVertical: 12,
                    paddingHorizontal: 14,
                    flexDirection: "row",
                    alignItems: "center",
                    backgroundColor: selected
                      ? nightMode
                        ? "#2A3A5A"
                        : "#EEF6FF"
                      : "transparent",
                    borderBottomWidth:
                      index === DROPDOWN_OPTIONS.length - 1 ? 0 : 1,
                    borderBottomColor: nightMode ? "#2E2E2E" : "#E5E7EB",
                  }}
                >
                  <Ionicons
                    name={selected ? "radio-button-on" : "radio-button-off"}
                    size={16}
                    color={selected ? highlightColor : iconColor}
                    style={{ marginRight: 10 }}
                  />
                  <Text
                    style={{
                      color: selected ? highlightColor : textColor,
                      fontWeight: selected ? "600" : "400",
                      fontSize: 13,
                      flex: 1,
                    }}
                  >
                    {option}
                  </Text>
                  {selected && (
                    <Ionicons
                      name="checkmark"
                      size={16}
                      color={nightMode ? "#10B981" : "#059669"}
                    />
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </Pressable>
    </Modal>
  );
};

export default CustomDropdown;
