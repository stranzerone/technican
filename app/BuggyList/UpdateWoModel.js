import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { usePermissions } from '../GlobalVariables/PermissionsContext';
import { workOrderService } from '../../services/apis/workorderApis';
import { useNavigation } from '@react-navigation/native';

const STATUS_OPTIONS = ['STARTED', 'HOLD', 'CANCELLED', 'REOPEN'];
const SCREEN_HEIGHT = Dimensions.get('window').height;

const CancelWorkorderModal = ({
  visible,
  onClose,
  reason,
  setReason,
  loading = false,
  title = 'Workorder',
  subtitle = 'Provide a reason for updating this workorder',
  wo,
}) => {
  const { nightMode } = usePermissions();
  const [updating, setUpdating] = useState(false);
  const [success, setSuccess] = useState(false);
  // Theme colors
  const colors = {
    background: nightMode ? '#1E1E1E' : '#FFFFFF',
    text: nightMode ? '#FFFFFF' : '#111827',
    subText: nightMode ? '#9CA3AF' : '#6B7280',
    border: nightMode ? '#374151' : '#E5E7EB',
    inputBg: nightMode ? '#2C2C2E' : '#FFFFFF',
    dropdownBg: nightMode ? '#2c2c2e' : '#f8f9fa',
    disabledText: nightMode ? '#555' : '#999',
    cardBg: nightMode ? '#2C2C2E' : '#F9FAFB',
    primary: '#1996D3', // theme color
    primaryLight: '#8CC8EB', // lighter shade for disabled
  };

  const [selectedStatus, setSelectedStatus] = useState(wo?.Status || '');
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [activeTab, setActiveTab] = useState('update'); // 'update' | 'history'
  const navigation = useNavigation()
  useEffect(() => {
    setSelectedStatus(wo?.Status || '');
  }, [wo?.Status]);
  const isStatusEnabled = (option) => {
    const current = wo?.Status?.toUpperCase() || '';

    // Always hide COMPLETED
    if (option === 'COMPLETED') return false;

    switch (current) {
      case 'HOLD':
        // From HOLD → can go to STARTED, HOLD, CANCELLED
        return ['STARTED', 'HOLD', 'CANCELLED'].includes(option);

      case 'STARTED':
        // From STARTED → can go to HOLD, STARTED, CANCELLED
        return ['STARTED', 'HOLD', 'CANCELLED'].includes(option);

      case 'CANCELLED':
        // From CANCELLED → only REOPEN
        return option === 'REOPEN';

      case 'OPEN':
        // From OPEN → only HOLD, CANCELLED
        return ['HOLD', 'CANCELLED'].includes(option);

      default:
        // Fallback: allow everything except same and empty
        return option !== current && option !== '';
    }
  };


  const canSubmit =
    !!reason?.trim() && !loading && selectedStatus && selectedStatus !== wo?.Status;

  const onConfirm = async () => {
    try {
      if (!canSubmit) return;
      setUpdating(true);
      const response = await workOrderService.markAsCompleteWo({
        item: wo,
        remark: reason,
        type: selectedStatus,
      });
      if (response.status == 'success') {
        setSuccess(true);
        setTimeout(() => {
          setSuccess(false);
          onClose(); // close modal (or navigation.goBack if you prefer)
          navigation.goBack()
        }, 1500);
      }
    } catch (error) {
      console.log('Error updating workorder:', error);
    } finally {
      setUpdating(false);
    }

  };
  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <View
        style={{
          flex: 1,
          backgroundColor: nightMode ? 'rgba(0,0,0,0.7)' : 'rgba(0,0,0,0.5)',
          justifyContent: 'flex-end',
        }}
      >
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View
            style={{
              backgroundColor: colors.background,
              borderTopLeftRadius: 16,
              borderTopRightRadius: 16,
              paddingHorizontal: 16,
              paddingTop: 12,
              paddingBottom: 20,
              borderTopWidth: 1,
              borderColor: colors.border,
              height: SCREEN_HEIGHT * 0.8, // 80% of screen height
            }}
          >
            {/* Header */}
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 12,
              }}
            >
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: colors.primary }}>
                {title}
              </Text>
              <TouchableOpacity
                onPress={onClose}
                disabled={loading}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: nightMode ? '#2C2C2E' : '#F3F4F6',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <FontAwesome name="times" size={16} color={colors.subText} />
              </TouchableOpacity>
            </View>

            {/* Tabs */}
            <View style={{ flexDirection: 'row', marginBottom: 12 }}>
              {['update', 'history'].map((tab) => (
                <TouchableOpacity
                  key={tab}
                  onPress={() => setActiveTab(tab)}
                  style={{
                    flex: 1,
                    paddingVertical: 10,
                    borderBottomWidth: 2,
                    borderBottomColor: activeTab === tab ? colors.primary : 'transparent',
                  }}
                >
                  <Text
                    style={{
                      textAlign: 'center',
                      fontWeight: '600',
                      color: activeTab === tab ? colors.primary : colors.subText,
                    }}
                  >
                    {tab === 'update' ? 'Update' : 'History'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Tab Content */}
            {activeTab === 'update' ? (
              <ScrollView
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ paddingBottom: 20 }}
              >
                {/* Status Dropdown */}
                <Text style={{ color: colors.text, fontWeight: '600', marginBottom: 6 }}>
                  Update Status
                </Text>
                <TouchableOpacity
                  style={{
                    borderWidth: 1,
                    borderColor: colors.border,
                    borderRadius: 12,
                    backgroundColor: colors.dropdownBg,
                    paddingHorizontal: 12,
                    paddingVertical: 12,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: dropdownVisible ? 0 : 14,
                  }}
                  onPress={() => setDropdownVisible(!dropdownVisible)}
                  disabled={loading}
                  activeOpacity={0.8}
                >
                  <Text style={{ color: colors.text, fontWeight: '500' }}>
                    {selectedStatus || 'Select Status'}
                  </Text>
                  <Ionicons
                    name={dropdownVisible ? 'chevron-up' : 'chevron-down'}
                    size={20}
                    color={colors.text}
                  />
                </TouchableOpacity>

                {dropdownVisible && (
                  <View
                    style={{
                      borderWidth: 1,
                      borderColor: colors.border,
                      borderRadius: 12,
                      backgroundColor: colors.dropdownBg,
                      marginBottom: 14,
                      maxHeight: 140,
                    }}
                  >
                    <ScrollView nestedScrollEnabled>
                      {STATUS_OPTIONS.filter(
                        (option) => option !== wo?.Status?.toUpperCase() && isStatusEnabled(option)
                      ).map((option, index, arr) => {
                        const selected = selectedStatus === option;
                        return (
                          <TouchableOpacity
                            key={option}
                            onPress={() => {
                              setSelectedStatus(option);
                              setDropdownVisible(false);
                            }}
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              paddingVertical: 12,
                              paddingHorizontal: 14,
                              backgroundColor: selected
                                ? nightMode
                                  ? '#2A3A5A'
                                  : '#EEF6FF'
                                : 'transparent',
                              borderBottomWidth: index === arr.length - 1 ? 0 : 1,
                              borderBottomColor: colors.border,
                            }}
                          >
                            <Ionicons
                              name={selected ? 'mark' : 'ellipse'}
                              size={15}
                              color={selected ? colors.primary : colors.text}
                              style={{ marginRight: 10 }}
                            />
                            <Text
                              style={{
                                color: colors.text,
                                fontWeight: selected ? '600' : '500',
                              }}
                            >
                              {option}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </ScrollView>
                  </View>
                )}

                {/* Reason Input */}
                <Text style={{ color: colors.text, fontWeight: '600', marginBottom: 6 }}>
                  Reason
                </Text>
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
                    color: colors.text,
                    marginBottom: 6,
                  }}
                />
                <Text style={{ color: colors.subText, fontSize: 14, marginBottom: 8 }}>
                  {subtitle}
                </Text>

                {/* Action Button */}
                {success ? (
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      paddingVertical: 14,
                      borderRadius: 10,
                      backgroundColor: 'green',
                      marginTop: 12,
                    }}
                  >
                    <FontAwesome name="check" size={16} color="#fff" />
                    <Text style={{ color: '#fff', fontWeight: '600', fontSize: 16, marginLeft: 6 }}>
                      Update Successful
                    </Text>
                  </View>
                ) : (
                  <TouchableOpacity
                    onPress={onConfirm}
                    disabled={!canSubmit || updating}
                    activeOpacity={0.8}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      paddingVertical: 14,
                      borderRadius: 10,
                      backgroundColor: canSubmit ? colors.primary : colors.primaryLight,
                      marginTop: 12,
                    }}
                  >
                    {updating ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <>
                        <FontAwesome name={canSubmit ? 'edit' : 'ban'} size={14} color="#fff" />
                        <Text style={{ color: '#fff', fontWeight: '600', fontSize: 16, marginLeft: 6 }}>
                          Update Workorder
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                )}

              </ScrollView>
            ) : (
              // History Tab
              <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
{wo?._uh && (JSON.parse(wo._uh).slice().reverse()).map((history, index) => (
                    <View
                    key={index}
                    className={`
    ${nightMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'} 
    rounded-2xl p-4 mb-3 shadow-sm border
  `}
                  >
                    {/* Status Change */}
                  { history?.s1 ? <Text className={nightMode ? 'text-gray-100 font-semibold' : 'text-gray-900 font-semibold'}>
                      Changed status from {history.s1} → {history.s}
                    </Text>  :  <Text className={nightMode ? 'text-gray-100 font-semibold' : 'text-gray-900 font-semibold'}>
                      Updated status to {history.s} 
                    </Text>}

                    {/* Remark */}
                    {history.r ? (
                      <Text className={nightMode ? 'text-gray-300 text-sm mt-2' : 'text-gray-600 text-sm mt-2'}>
                        Remark: {history.r}
                      </Text>
                    ) : null}

                    {/* Time */}
                    <Text className={nightMode ? 'text-gray-400 text-xs mt-3' : 'text-gray-500 text-xs mt-3'}>
                      {history.t}
                    </Text>
                  </View>


                ))}
                {(!wo?._uh || wo._uh.length === 0) && (
                  <Text style={{ color: colors.subText, textAlign: 'center', marginTop: 20 }}>
                    No history available
                  </Text>
                )}
              </ScrollView>
            )}
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

export default CancelWorkorderModal;
