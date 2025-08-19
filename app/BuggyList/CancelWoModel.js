import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Modal,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  useColorScheme
} from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { usePermissions } from '../GlobalVariables/PermissionsContext';

const CancelWorkorderModal = ({
  visible,
  onClose,
  reason,
  setReason,
  onConfirm,       // async handler to call API with reason
  loading = false, // show spinner and disable actions
  title = 'Cancel Workorder',
  subtitle = 'Provide a reason for canceling this workorder',
  errorText = '',  // optional error to display
}) => {
  const canSubmit = !!reason?.trim() && !loading;
const {nightMode}  = usePermissions()
  const colors = {
    background: nightMode ? '#1E1E1E' : '#FFFFFF',
    text: nightMode ? '#FFFFFF' : '#111827',
    subText: nightMode ? '#9CA3AF' : '#6B7280',
    border: nightMode ? '#374151' : '#E5E7EB',
    inputBg: nightMode ? '#2C2C2E' : '#FFFFFF'
  };

  return (
    <Modal
      animationType="slide"
      transparent
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={{ flex: 1, backgroundColor: nightMode ? 'rgba(0,0,0,0.7)' : 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={{
            backgroundColor: colors.background,
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16,
            paddingHorizontal: 16,
            paddingTop: 12,
            paddingBottom: 20,
            borderTopWidth: 1,
            borderColor: colors.border
          }}>
            {/* Header */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#DC2626' }}>{title}</Text>
              <TouchableOpacity
                onPress={onClose}
                disabled={loading}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: nightMode ? '#2C2C2E' : '#F3F4F6',
                  justifyContent: 'center',
                  alignItems: 'center'
                }}
              >
                <FontAwesome name="times" size={16} color={colors.subText} />
              </TouchableOpacity>
            </View>
            <Text style={{ color: colors.subText, fontSize: 14, marginBottom: 8 }}>
              {subtitle}
            </Text>

            {/* Reason Input */}
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ flexGrow: 0 }}
            >
              <Text style={{ color: colors.text, fontWeight: '600', marginBottom: 6 }}>Reason</Text>
              <TextInput
                value={reason}
                onChangeText={setReason}
                placeholder="Enter reason..."
                placeholderTextColor={nightMode ? '#6B7280' : '#9CA3AF'}
                multiline
                editable={!loading}
                style={{
                  backgroundColor: colors.inputBg,
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 12,
                  padding: 12,
                  minHeight: 100,
                  textAlignVertical: 'top',
                  color: colors.text
                }}
              />
              <Text style={{
                marginTop: 4,
                fontSize: 12,
                color: errorText ? '#DC2626' : colors.subText
              }}>
                {errorText || 'A clear reason helps maintain accurate records.'}
              </Text>
            </ScrollView>

            {/* Action Buttons */}
            <View style={{ marginTop: 16 }}>
              <TouchableOpacity
                onPress={onConfirm}
                disabled={!canSubmit}
                activeOpacity={0.8}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingVertical: 14,
                  borderRadius: 10,
                  backgroundColor: canSubmit ? '#DC2626' : '#FCA5A5'
                }}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <FontAwesome name="ban" size={14} color="#fff" />
                    <Text style={{
                      color: '#fff',
                      fontWeight: '600',
                      fontSize: 16,
                      marginLeft: 6
                    }}>
                      Cancel Workorder
                    </Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                onPress={onClose}
                disabled={loading}
                style={{
                  paddingVertical: 12,
                  marginTop: 8,
                  borderRadius: 10,
                  borderWidth: 1,
                  borderColor: colors.border,
                  backgroundColor: colors.background
                }}
              >
                <Text style={{
                  textAlign: 'center',
                  fontWeight: '500',
                  color: colors.text
                }}>
                  Close
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={{
              textAlign: 'center',
              color: colors.subText,
              fontSize: 12,
              marginTop: 12
            }}>
            </Text>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

export default CancelWorkorderModal;
