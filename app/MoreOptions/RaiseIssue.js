import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  StatusBar,
  SafeAreaView,
  Alert,
  Image,
  ActivityIndicator,
  Animated,
  Dimensions,
} from 'react-native';
import { Feather, MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { usePermissions } from '../GlobalVariables/PermissionsContext';

const { width } = Dimensions.get('window');

// JIRA-inspired professional theme
const JIRA_BLUE = "#0052CC";
const JIRA_SECONDARY = "#42526E";
const JIRA_SUCCESS = "#36B37E";
const JIRA_WARNING = "#FFAB00";
const JIRA_DANGER = "#DE350B";

const lightTheme = {
  primaryColor: JIRA_BLUE,
  secondaryColor: JIRA_SECONDARY,
  backgroundColor: "#F4F5F7",
  cardBackground: "#FFFFFF",
  headerBackground: "#FFFFFF",
  textPrimary: "#172B4D",
  textSecondary: "#5E6C84",
  textMuted: "#8993A4",
  shadowColor: "#091E4240",
  inputBorder: "#DFE1E6",
  inputBorderFocus: JIRA_BLUE,
  inputPlaceholder: "#8993A4",
  buttonText: "#FFFFFF",
  successColor: JIRA_SUCCESS,
  warningColor: JIRA_WARNING,
  dangerColor: JIRA_DANGER,
  dividerColor: "#EBECF0",
  hoverColor: "#F4F5F7",
};

const darkTheme = {
  primaryColor: "#579DFF",
  secondaryColor: "#8590A2",
  backgroundColor: "#1D2125",
  cardBackground: "#282E36",
  headerBackground: "#22272B",
  textPrimary: "#B6C2CF",
  textSecondary: "#8590A2",
  textMuted: "#626F86",
  shadowColor: "#03040442",
  inputBorder: "#454F59",
  inputBorderFocus: "#579DFF",
  inputPlaceholder: "#626F86",
  buttonText: "#1D2125",
  successColor: "#1F845A",
  warningColor: "#F5CD47",
  dangerColor: "#F87168",
  dividerColor: "#3C434F",
  hoverColor: "#2C333A",
};

// Priority options
const PRIORITY_OPTIONS = [
  { value: 'highest', label: 'Highest', icon: 'keyboard-double-arrow-up', color: '#DE350B' },
  { value: 'high', label: 'High', icon: 'keyboard-arrow-up', color: '#FF5722' },
  { value: 'medium', label: 'Medium', icon: 'drag-handle', color: '#FF9800' },
  { value: 'low', label: 'Low', icon: 'keyboard-arrow-down', color: '#4CAF50' },
  { value: 'lowest', label: 'Lowest', icon: 'keyboard-double-arrow-down', color: '#2196F3' },
];

// Issue type options
const ISSUE_TYPES = [
  { value: 'bug', label: 'Bug', icon: 'bug-report', color: '#DE350B' },
  { value: 'task', label: 'Task', icon: 'check-box', color: '#0052CC' },
  { value: 'story', label: 'Story', icon: 'bookmark', color: '#36B37E' },
  { value: 'improvement', label: 'Improvement', icon: 'trending-up', color: '#FFAB00' },
];

// Mock Jira API call (same as original)
const createJiraIssue = async (issueData) => {
  await new Promise(resolve => setTimeout(resolve, 2000));
  return { id: '12345', key: 'APP-678', self: 'mock-jira-url/APP-678' };
};

// Custom dropdown component
const CustomDropdown = ({ value, options, onSelect, placeholder, theme, icon }) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectedOption = options.find(opt => opt.value === value);

  return (
    <View style={styles.dropdownContainer}>
      <Pressable
        onPress={() => setIsOpen(!isOpen)}
        style={[
          styles.dropdownButton,
          {
            backgroundColor: theme.cardBackground,
            borderColor: theme.inputBorder,
          }
        ]}
      >
        <View style={styles.dropdownContent}>
          {selectedOption ? (
            <View style={styles.selectedOptionContainer}>
              <MaterialIcons 
                name={selectedOption.icon} 
                size={20} 
                color={selectedOption.color} 
              />
              <Text style={[styles.selectedOptionText, { color: theme.textPrimary }]}>
                {selectedOption.label}
              </Text>
            </View>
          ) : (
            <Text style={[styles.dropdownPlaceholder, { color: theme.inputPlaceholder }]}>
              {placeholder}
            </Text>
          )}
        </View>
        <MaterialIcons 
          name={isOpen ? "keyboard-arrow-up" : "keyboard-arrow-down"} 
          size={24} 
          color={theme.textSecondary} 
        />
      </Pressable>
      
      {isOpen && (
        <View style={[styles.dropdownOptions, { backgroundColor: theme.cardBackground, shadowColor: theme.shadowColor }]}>
          {options.map((option) => (
            <Pressable
              key={option.value}
              onPress={() => {
                onSelect(option.value);
                setIsOpen(false);
              }}
              style={({ pressed }) => [
                styles.dropdownOption,
                {
                  backgroundColor: pressed ? theme.hoverColor : 'transparent',
                }
              ]}
            >
              <MaterialIcons 
                name={option.icon} 
                size={20} 
                color={option.color} 
              />
              <Text style={[styles.dropdownOptionText, { color: theme.textPrimary }]}>
                {option.label}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
};

export default function ProfessionalIssueScreen({ navigation }) {
  const {nightMode} = usePermissions();
  const theme = nightMode ? darkTheme : lightTheme;

  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [issueType, setIssueType] = useState('');
  const [priority, setPriority] = useState('medium');
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    StatusBar.setBarStyle(nightMode ? 'light-content' : 'dark-content');
    StatusBar.setBackgroundColor(theme.headerBackground);
  }, [nightMode]);

  const pickImageOrVideo = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please grant media library permissions to attach files.');
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      setSelectedMedia({
        uri: result.assets[0].uri,
        type: result.assets[0].mediaType,
        fileName: result.assets[0].fileName || 'attachment',
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!summary.trim()) {
      newErrors.summary = 'Summary is required';
    }

    if (!issueType) {
      newErrors.issueType = 'Issue type is required';
    }

    if (!description.trim()) {
      newErrors.description = 'Description is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmitIssue = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const issueData = {
        summary,
        description,
        issueType,
        priority,
        attachmentUri: selectedMedia?.uri || null,
        attachmentType: selectedMedia?.type || null,
      };

      await createJiraIssue(issueData);

      // Success animation
      setShowSuccessMessage(true);
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setTimeout(() => {
          Animated.parallel([
            Animated.timing(fadeAnim, {
              toValue: 0,
              duration: 300,
              useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
              toValue: 50,
              duration: 300,
              useNativeDriver: true,
            }),
          ]).start(() => {
            setShowSuccessMessage(false);
            navigation?.goBack() || console.log('Issue submitted successfully');
          });
        }, 2000);
      });

    } catch (error) {
      console.error('Failed to submit issue:', error);
      Alert.alert('Error', 'Failed to submit issue. Please try again.');
    } finally {
      if (!showSuccessMessage) {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.backgroundColor }]}>
    

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollViewContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Branding */}
        <View style={styles.brandingContainer}>
          <Image
            source={{ uri: 'https://factech.co.in/fronts/images/Final_Logo_grey.png' }}
            style={styles.factechLogo}
            resizeMode="contain"
          />
          <Text style={[styles.brandingText, { color: theme.textMuted }]}>
            Powered by Factech
          </Text>
        </View>

     

        {/* Summary Input */}
        <View style={styles.formSection}>
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
            Summary *
          </Text>
          <TextInput
            style={[
              styles.textInput,
              {
                backgroundColor: theme.cardBackground,
                color: theme.textPrimary,
                borderColor: errors.summary ? theme.dangerColor : theme.inputBorder,
              }
            ]}
            placeholder="Brief summary of the issue"
            placeholderTextColor={theme.inputPlaceholder}
            value={summary}
            onChangeText={(text) => {
              setSummary(text);
              if (errors.summary) {
                setErrors(prev => ({ ...prev, summary: null }));
              }
            }}
            maxLength={255}
          />
          {errors.summary && (
            <Text style={[styles.errorText, { color: theme.dangerColor }]}>
              {errors.summary}
            </Text>
          )}
        </View>

        {/* Description Input */}
        <View style={styles.formSection}>
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
            Description *
          </Text>
          <TextInput
            style={[
              styles.textArea,
              {
                backgroundColor: theme.cardBackground,
                color: theme.textPrimary,
                borderColor: errors.description ? theme.dangerColor : theme.inputBorder,
              }
            ]}
            placeholder="Provide detailed information about the issue including steps to reproduce, expected behavior, and actual behavior"
            placeholderTextColor={theme.inputPlaceholder}
            value={description}
            onChangeText={(text) => {
              setDescription(text);
              if (errors.description) {
                setErrors(prev => ({ ...prev, description: null }));
              }
            }}
            multiline
            numberOfLines={6}
            textAlignVertical="top"
          />
          {errors.description && (
            <Text style={[styles.errorText, { color: theme.dangerColor }]}>
              {errors.description}
            </Text>
          )}
        </View>

        {/* Attachments */}
        <View style={styles.formSection}>
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
            Attachments
          </Text>
          <View style={[styles.attachmentContainer, { backgroundColor: theme.cardBackground }]}>
            <Pressable
              onPress={pickImageOrVideo}
              style={({ pressed }) => [
                styles.attachButton,
                {
                  backgroundColor: pressed ? theme.hoverColor : 'transparent',
                  borderColor: theme.inputBorder,
                }
              ]}
            >
              <Feather name="paperclip" size={20} color={theme.textSecondary} />
              <Text style={[styles.attachButtonText, { color: theme.textSecondary }]}>
                Attach files
              </Text>
            </Pressable>

            {selectedMedia && (
              <View style={styles.attachmentPreview}>
                <View style={styles.attachmentInfo}>
                  <MaterialIcons 
                    name={selectedMedia.type === 'image' ? 'image' : 'videocam'} 
                    size={24} 
                    color={theme.primaryColor} 
                  />
                  <Text style={[styles.attachmentName, { color: theme.textPrimary }]}>
                    {selectedMedia.fileName}
                  </Text>
                </View>
                <Pressable 
                  onPress={() => setSelectedMedia(null)}
                  style={styles.removeAttachment}
                >
                  <Feather name="x" size={16} color={theme.textSecondary} />
                </Pressable>
              </View>
            )}
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionContainer}>
          <Pressable
            onPress={handleSubmitIssue}
            disabled={isSubmitting}
            style={({ pressed }) => [
              styles.submitButton,
              {
                backgroundColor: theme.primaryColor,
                opacity: pressed || isSubmitting ? 0.8 : 1,
              }
            ]}
          >
            {isSubmitting ? (
              <ActivityIndicator color={theme.buttonText} size="small" />
            ) : (
              <>
                <Text style={[styles.submitButtonText, { color: theme.buttonText }]}>
                  Create Issue
                </Text>
                <Feather name="arrow-right" size={16} color={theme.buttonText} />
              </>
            )}
          </Pressable>

          <Pressable
            onPress={() => navigation?.goBack()}
            style={({ pressed }) => [
              styles.cancelButton,
              {
                backgroundColor: pressed ? theme.hoverColor : 'transparent',
              }
            ]}
          >
            <Text style={[styles.cancelButtonText, { color: theme.textSecondary }]}>
              Cancel
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Success Message */}
      {showSuccessMessage && (
        <Animated.View 
          style={[
            styles.successOverlay,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            }
          ]}
        >
          <View style={[styles.successMessage, { backgroundColor: theme.successColor }]}>
            <MaterialIcons name="check-circle" size={32} color="#FFFFFF" />
            <Text style={styles.successText}>Issue Created Successfully!</Text>
            <Text style={styles.successSubtext}>Your issue has been submitted</Text>
          </View>
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 16,
  },
  themeToggle: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    padding: 16,
  },
  brandingContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  factechLogo: {
    width: 120,
    height: 40,
    marginBottom: 4,
  },
  brandingText: {
    fontSize: 12,
    fontWeight: '500',
  },
  formSection: {
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    minHeight: 120,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  errorText: {
    fontSize: 12,
    marginTop: 4,
    fontWeight: '500',
  },
  dropdownContainer: {
    position: 'relative',
    zIndex: 1000,
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  dropdownContent: {
    flex: 1,
  },
  selectedOptionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectedOptionText: {
    fontSize: 16,
    marginLeft: 8,
    fontWeight: '500',
  },
  dropdownPlaceholder: {
    fontSize: 16,
  },
  dropdownOptions: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    borderRadius: 8,
    marginTop: 4,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 1001,
  },
  dropdownOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  dropdownOptionText: {
    fontSize: 16,
    marginLeft: 8,
    fontWeight: '500',
  },
  attachmentContainer: {
    borderRadius: 8,
    padding: 16,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  attachButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 8,
    paddingVertical: 16,
    marginBottom: 12,
  },
  attachButtonText: {
    fontSize: 16,
    marginLeft: 8,
    fontWeight: '500',
  },
  attachmentPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  attachmentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  attachmentName: {
    fontSize: 14,
    marginLeft: 8,
    fontWeight: '500',
  },
  removeAttachment: {
    padding: 4,
  },
  actionContainer: {
    marginTop: 16,
    marginBottom: 32,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    paddingVertical: 16,
    paddingHorizontal: 24,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  cancelButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    paddingVertical: 16,
    paddingHorizontal: 24,
    marginTop: 12,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  successOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  successMessage: {
    alignItems: 'center',
    padding: 32,
    borderRadius: 16,
    marginHorizontal: 32,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 16,
  },
  successText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    marginTop: 16,
    textAlign: 'center',
  },
  successSubtext: {
    color: '#FFFFFF',
    fontSize: 14,
    marginTop: 4,
    opacity: 0.9,
    textAlign: 'center',
  },
});