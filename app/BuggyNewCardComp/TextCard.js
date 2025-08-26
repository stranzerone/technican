import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import RemarkCard from "./RemarkCard";
import styles from "./styles";
import useConvertToSystemTime from "../TimeConvertot/ConvertUtcToIst";
import { workOrderService } from "../../services/apis/workorderApis";
import { usePermissions } from "../GlobalVariables/PermissionsContext";
import CheckboxCardHeader from "./TopRow";

const TextCard = ({ item, onUpdate, editable, type, wo, as, index }) => {
  const { nightMode } = usePermissions();
  const updatedTime = useConvertToSystemTime(item?.updated_at);

  const [title, setTitle] = useState(item.title ?? "");
  const [value, setValue] = useState(item.result ?? "");

  // track last saved state
  const lastSavedRef = useRef({ title: item.title ?? "", value: item.result ?? "" });
  const debounceRef = useRef(null);

  const backgroundColor = editable
    ? value
      ? nightMode ? "#254D32" : "#DFF6DD"
      : nightMode ? "#1F1F1F" : "#FFFFFF"
    : value
    ? nightMode ? "#1F3F2B" : "#DCFCE7"
    : nightMode ? "#121212" : "#E5E7EB";

  const textColor = nightMode ? "#E5E5EA" : "#1F2937";
  const inputBG = nightMode ? "#2C2C2E" : "#F9FAFB";
  const inputText = nightMode ? "#F5F5F5" : "#111827";
  const placeholderTextColor = nightMode ? "#A1A1AA" : "#9CA3AF";

  const callUpdateAPI = async (fieldChanged) => {
    try {
      // skip if nothing changed
      if (
        title === lastSavedRef.current.title &&
        value === lastSavedRef.current.value
      ) {
        return;
      }

      const payload = {
        id: item.id,
        result: (value ?? "").toString().trim(),
        title: (title ?? "").toString().trim(),
        WoUuId: item.ref_uuid,
        meta: { fieldChanged },
      };

      await workOrderService.updateInstruction(payload);
      lastSavedRef.current = { title, value }; // update snapshot
      onUpdate && onUpdate();
    } catch (error) {
      console.error("Error updating instruction:", error);
    }
  };

  // Debounced save (while typing, 4s idle)
  useEffect(() => {
    if (!editable) return;

    if (
      title !== lastSavedRef.current.title ||
      value !== lastSavedRef.current.value
    ) {
      if (debounceRef.current) clearTimeout(debounceRef.current);

      debounceRef.current = setTimeout(() => {
        callUpdateAPI("debounced");
      }, 2000);
    }

    return () => clearTimeout(debounceRef.current);
  }, [title, value, editable]);

  // Force save on blur / focus out
  const handleBlur = () => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    callUpdateAPI("blur");
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.select({ ios: "padding", android: undefined })}
    >
      <ScrollView keyboardShouldPersistTaps="handled">
        <View
          style={[styles.inputContainer, { backgroundColor }]}
          className="p-3 border border-gray-200 rounded-md mb-3 shadow-sm"
        >
          {/* Header */}
          <CheckboxCardHeader
            item={item}
            as={as}
            wo={wo}
            nightMode={nightMode}
            updatedTime={updatedTime}
          />

          {/* Order/Label */}
          <View className="flex-row items-start p-2">
            <Text className="font-bold text-md mr-2" style={{ color: textColor }}>
              {index + 1}.
            </Text>
            <Text style={[styles.title, { color: textColor }]}>
              {item.title}
            </Text>
          </View>

          {/* Input Field */}
          {editable ? (
            <TextInput
              style={[
                styles.inputContainer,
                {
                  backgroundColor: inputBG,
                  color: inputText,
                  height: 35,
                  padding: 8,
                  borderRadius: 6,
                },
              ]}
              value={value}
              onChangeText={setValue}
              keyboardType={
                type === "number"
                  ? Platform.OS === "android"
                    ? "number-pad"
                    : "numeric"
                  : "default"
              }
              returnKeyType="done"
              onBlur={handleBlur}        // 👈 immediate save on blur
              onEndEditing={handleBlur}  // 👈 immediate save on keyboard close
              placeholder={
                type === "number" ? "Enter Numerical Value" : "Enter your text"
              }
              placeholderTextColor={placeholderTextColor}
            />
          ) : (
            <Text style={[styles.inputContainer, { color: textColor }]}>
              {item.result}
            </Text>
          )}

          {/* Remarks */}
          <RemarkCard item={item} editable={editable} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default TextCard;
