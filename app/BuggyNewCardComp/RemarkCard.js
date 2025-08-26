import { useEffect, useRef, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Platform } from "react-native";
import styles from "./styles";
import Icon from "react-native-vector-icons/FontAwesome";
import { workOrderService } from "../../services/apis/workorderApis";
import { usePermissions } from "../GlobalVariables/PermissionsContext";

const RemarkCard = ({ item, editable }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [remark, setRemark] = useState(item.remarks || "");
  const inputRef = useRef(null);
  const lastSaveRef = useRef(0); // throttle consecutive saves
  const { nightMode } = usePermissions();

  const focusInput = () => {
    // Small delay helps ensure focus after re-render
    setTimeout(() => {
      inputRef.current?.focus();
    }, Platform.OS === "ios" ? 0 : 80);
  };

  const handleTitleClick = () => {
    if (!editable) return;
    setIsEditing(true);
    focusInput();
  };

  const handleRemarkChange = (text) => {
    setRemark(text);
  };

  const saveRemark = async () => {
    const now = Date.now();
    // Throttle: avoid duplicate rapid saves if both onBlur and onEndEditing fire
    if (now - lastSaveRef.current < 350) return;
    lastSaveRef.current = now;

    try {
      const payload = {
        id: item.id,
        remarks: (remark || "").trim(),
        WoUuId: item.ref_uuid,
      };
      await workOrderService.updateInstruction(payload, null, null, "isRemark");
    } catch (error) {
      console.error("Error updating remark:", error);
    }
  };

  const handleFinishEditing = async () => {
    // Do not force Keyboard.dismiss() here so it can stay up
    // when user taps into another input elsewhere
    await saveRemark();
    setIsEditing(false);
  };

  return (
    <View className="ml-1 flex-grow">
      {isEditing ? (
        <TextInput
          ref={inputRef}
          style={[styles.inputContainer, { height: 35 }]}
          value={remark}
          onChangeText={handleRemarkChange}
          placeholder="Enter remark up to 250 char"
          className="border border-gray-300 rounded p-2 mt-2"
          // Calling the same save handler from both is safe due to throttle
          onEndEditing={handleFinishEditing}
          onBlur={handleFinishEditing}
          returnKeyType="done"
          blurOnSubmit={true}
        />
      ) : (
        <TouchableOpacity disabled={!editable} onPress={handleTitleClick}>
          <Text
            className="text-xs font-bold mt-2"
            style={{ color: nightMode ? "white" : "#074B7C" }}
          >
            <Icon name="pencil" size={16} />{"  "}
            Remark: {remark || "Click to add remark"}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default RemarkCard;
