import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Animated,
  Dimensions,
  ScrollView,
  TextInput,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';

const { width } = Dimensions.get('window');

const AmazonStyleFilter = ({
  visible,
  onClose,
  selectedFilter,
  selectedFlag,
  selectedDate,
  onApplyFilter,
  nightMode,
}) => {
  const [activeSection, setActiveSection] = useState('status');
  const [localFilter, setLocalFilter] = useState(selectedFilter || 'OPEN');
  const [localFlag, setLocalFlag] = useState(selectedFlag || 'No Delay');
  const [localDate, setLocalDate] = useState(selectedDate || 'all');
  const [customDateFrom, setCustomDateFrom] = useState('');
  const [customDateTo, setCustomDateTo] = useState('');
  const [workorderType, setWorkorderType] = useState('asset'); // 'asset' | 'location' | 'pm'
  const [workorderQuery, setWorkorderQuery] = useState('');

  const slideAnim = useRef(new Animated.Value(-width)).current;
  const overlayAnim = useRef(new Animated.Value(0)).current;

  const colors = {
    background: nightMode ? '#1a1a1a' : '#ffffff',
    surface: nightMode ? '#2d2d2d' : '#f8f9fa',
    text: nightMode ? '#ffffff' : '#333333',
    textSecondary: nightMode ? '#cccccc' : '#666666',
    primary: nightMode ? '#4a9eff' : '#074B7C',
    border: nightMode ? '#404040' : '#e0e0e0',
    active: nightMode ? '#2d5a8e' : '#e3f2fd',
    shadow: '#000000',
    sidebarBg: nightMode ? '#2a2a2a' : '#f5f5f5',
    sidebarActive: nightMode ? '#3a3a3a' : '#e8e8e8',
  };

  useEffect(() => {
    if (visible) {
      setLocalFilter(selectedFilter || 'OPEN');
      setLocalFlag(selectedFlag || 'No Delay');
      setLocalDate(selectedDate || 'all');
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(overlayAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: false,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: -width,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(overlayAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: false,
        }),
      ]).start();
    }
  }, [visible]);

  const handleClose = () => onClose();

  const handleApply = () => {
    onApplyFilter?.({
      filter: localFilter,
      flag: localFlag,
      date: localDate,
      customDateFrom: localDate === 'custom' ? customDateFrom : '',
      customDateTo: localDate === 'custom' ? customDateTo : '',
      workorderType,
      workorderQuery,
    });
    onClose?.();
  };

  const handleReset = () => {
    setLocalFilter('OPEN');
    setLocalFlag('No Delay');
    setLocalDate('all');
    setCustomDateFrom('');
    setCustomDateTo('');
    setWorkorderType('asset');
    setWorkorderQuery('');
  };

  const renderStatusSection = () => (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Status</Text>
      <View style={styles.optionsContainer}>
        {['OPEN', 'STARTED', 'COMPLETED', 'HOLD', 'CANCELLED', 'REOPEN'].map((status) => (
          <TouchableOpacity
            key={status}
            style={[
              styles.optionButton,
              {
                backgroundColor: localFilter === status ? colors.active : 'transparent',
                borderColor: localFilter === status ? colors.primary : colors.border,
              },
            ]}
            onPress={() => setLocalFilter(status)}
          >
            <Text
              style={[
                styles.optionText,
                {
                  color: localFilter === status ? colors.primary : colors.text,
                  fontWeight: localFilter === status ? '600' : '400',
                },
              ]}
            >
              {status}
            </Text>
            {localFilter === status && (
              <Icon name="check" size={16} color={colors.primary} style={styles.checkIcon} />
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderFlagSection = () => (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Flag</Text>
      <View style={styles.optionsContainer}>
        {['No Delay', 'Delay', 'All'].map((flag) => (
          <TouchableOpacity
            key={flag}
            style={[
              styles.optionButton,
              {
                backgroundColor: localFlag === flag ? colors.active : 'transparent',
                borderColor: localFlag === flag ? colors.primary : colors.border,
              },
            ]}
            onPress={() => setLocalFlag(flag)}
          >
            <Text
              style={[
                styles.optionText,
                {
                  color: localFlag === flag ? colors.primary : colors.text,
                  fontWeight: localFlag === flag ? '600' : '400',
                },
              ]}
            >
              {flag}
            </Text>
            {localFlag === flag && (
              <Icon name="check" size={16} color={colors.primary} style={styles.checkIcon} />
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderDateSection = () => (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Date</Text>
      <View style={styles.optionsContainer}>
        {['Today', 'Yesterday', 'All'].map((date) => (
          <TouchableOpacity
            key={date}
            style={[
              styles.optionButton,
              {
                backgroundColor: localDate === date ? colors.active : 'transparent',
                borderColor: localDate === date ? colors.primary : colors.border,
              },
            ]}
            onPress={() => setLocalDate(date)}
          >
            <Text
              style={[
                styles.optionText,
                {
                  color: localDate === date ? colors.primary : colors.text,
                  fontWeight: localDate === date ? '600' : '400',
                },
              ]}
            >
              {date}
            </Text>
            {localDate === date && (
              <Icon name="check" size={16} color={colors.primary} style={styles.checkIcon} />
            )}
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          style={[
            styles.optionButton,
            {
              backgroundColor: localDate === 'custom' ? colors.active : 'transparent',
              borderColor: localDate === 'custom' ? colors.primary : colors.border,
            },
          ]}
          onPress={() => setLocalDate('custom')}
        >
          <Text
            style={[
              styles.optionText,
              {
                color: localDate === 'custom' ? colors.primary : colors.text,
                fontWeight: localDate === 'custom' ? '600' : '400',
              },
            ]}
          >
            Custom Date
          </Text>
          {localDate === 'custom' && (
            <Icon name="check" size={16} color={colors.primary} style={styles.checkIcon} />
          )}
        </TouchableOpacity>

        {localDate === 'custom' && (
          <View style={styles.customDateContainer}>
            <View style={styles.dateInputRow}>
              <Text style={[styles.dateLabel, { color: colors.textSecondary }]}>From:</Text>
              <TextInput
                style={[styles.dateInput, { borderColor: colors.border, backgroundColor: colors.surface, color: colors.text }]}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={colors.textSecondary}
                value={customDateFrom}
                onChangeText={setCustomDateFrom}
              />
            </View>

            <View style={styles.dateInputRow}>
              <Text style={[styles.dateLabel, { color: colors.textSecondary }]}>To:</Text>
              <TextInput
                style={[styles.dateInput, { borderColor: colors.border, backgroundColor: colors.surface, color: colors.text }]}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={colors.textSecondary}
                value={customDateTo}
                onChangeText={setCustomDateTo}
              />
            </View>
          </View>
        )}
      </View>
    </View>
  );

  const renderWorkorderSection = () => (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Workorder</Text>

      <View style={styles.searchBar}>
        <Icon name="search" size={16} color={colors.textSecondary} style={{ marginRight: 8 }} />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder="Search by name or code"
          placeholderTextColor={colors.textSecondary}
          value={workorderQuery}
          onChangeText={setWorkorderQuery}
        />
      </View>

      <View style={styles.woTypesRow}>
        {[
          { key: 'asset', label: 'Asset', icon: 'cubes' },
          { key: 'location', label: 'Location', icon: 'map-marker' },
          { key: 'pm', label: 'PM', icon: 'calendar' },
        ].map((opt) => (
          <TouchableOpacity
            key={opt.key}
            onPress={() => setWorkorderType(opt.key)}
            style={[
              styles.woTypeBtn,
              {
                borderColor: workorderType === opt.key ? colors.primary : colors.border,
                backgroundColor: workorderType === opt.key ? colors.active : 'transparent',
              },
            ]}
          >
            <Icon
              name={opt.icon}
              size={16}
              color={workorderType === opt.key ? colors.primary : colors.textSecondary}
              style={{ marginRight: 8 }}
            />
            <Text
              style={{
                color: workorderType === opt.key ? colors.primary : colors.text,
                fontWeight: workorderType === opt.key ? '600' : '400',
              }}
            >
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.helperTextRow}>
        <Icon name="info-circle" size={14} color={colors.textSecondary} style={{ marginRight: 6 }} />
        <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
          Choose type, enter search, then Apply Filters
        </Text>
      </View>
    </View>
  );

  const renderSection = () => {
    switch (activeSection) {
      case 'status':
        return renderStatusSection();
      case 'flag':
        return renderFlagSection();
      case 'date':
        return renderDateSection();
      case 'workorder':
        return renderWorkorderSection();
      default:
        return renderStatusSection();
    }
  };

  const filterCategories = [
    { key: 'status', label: 'Status', icon: 'list' },
    { key: 'flag', label: 'Flag', icon: 'flag' },
    { key: 'date', label: 'Date', icon: 'calendar' },
    { key: 'workorder', label: 'Workorder', icon: 'sliders' },
  ];

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={handleClose}>
      <View style={styles.modalContainer}>
        <Animated.View
          style={[
            styles.overlay,
            { opacity: overlayAnim, backgroundColor: '#00000090' },
          ]}
        >
          <TouchableOpacity style={{ flex: 1 }} onPress={handleClose} activeOpacity={1} />
        </Animated.View>

        <Animated.View
          style={[
            styles.filterPanel,
            { transform: [{ translateX: slideAnim }], backgroundColor: colors.background },
          ]}
        >
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>Filter Work Orders</Text>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
              <Icon name="times" size={20} color={colors.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.mainContent}>
            <View style={[styles.sidebar, { backgroundColor: colors.sidebarBg }]}>
              {filterCategories.map((category) => (
                <TouchableOpacity
                  key={category.key}
                  style={[
                    styles.sidebarItem,
                    {
                      backgroundColor: activeSection === category.key ? colors.sidebarActive : 'transparent',
                      borderLeftColor: activeSection === category.key ? colors.primary : 'transparent',
                    },
                  ]}
                  onPress={() => setActiveSection(category.key)}
                >
                  <Icon
                    name={category.icon}
                    size={18}
                    color={activeSection === category.key ? colors.primary : colors.textSecondary}
                    style={styles.sidebarIcon}
                  />
                  <Text
                    style={[
                      styles.sidebarText,
                      {
                        color: activeSection === category.key ? colors.primary : colors.textSecondary,
                        fontWeight: activeSection === category.key ? '600' : '400',
                      },
                    ]}
                  >
                    {category.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.contentArea}>
              <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {renderSection()}
              </ScrollView>
            </View>
          </View>

          <View style={[styles.footer, { borderTopColor: colors.border }]}>
            <TouchableOpacity style={[styles.resetButton, { borderColor: colors.border }]} onPress={handleReset}>
              <Text style={[styles.resetButtonText, { color: colors.textSecondary }]}>Reset</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.applyButton, { backgroundColor: colors.primary }]} onPress={handleApply}>
              <Text style={[styles.applyButtonText, { color: colors.background }]}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    width: '100%',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  filterPanel: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: width,
    height: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  closeButton: { padding: 8 },
  mainContent: { flex: 1, flexDirection: 'row' },
  sidebar: { width: 120, borderRightWidth: 1, borderRightColor: '#e0e0e0' },
  sidebarItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderLeftWidth: 3,
    borderLeftColor: 'transparent',
  },
  sidebarIcon: { marginRight: 8 },
  sidebarText: { fontSize: 14 },
  contentArea: { flex: 1 },
  content: { flex: 1, paddingHorizontal: 20, paddingTop: 16 },
  section: { marginTop: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 16 },
  optionsContainer: { gap: 12 },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 8,
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  optionText: { fontSize: 14 },
  checkIcon: { marginLeft: 8 },
  customDateContainer: {
    marginTop: 16,
    padding: 16,
    backgroundColor: 'rgba(0, 123, 255, 0.05)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 123, 255, 0.2)',
  },
  dateInputRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  dateLabel: { fontSize: 14, width: 50, marginRight: 12 },
  dateInput: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 6,
    borderWidth: 1,
    fontSize: 14,
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    gap: 12,
  },
  resetButton: { flex: 1, paddingVertical: 14, borderRadius: 8, borderWidth: 1, alignItems: 'center' },
  resetButtonText: { fontSize: 14, fontWeight: '500' },
  applyButton: { flex: 2, paddingVertical: 14, borderRadius: 8, alignItems: 'center' },
  applyButtonText: { fontSize: 14, fontWeight: '600' },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderColor: '#e0e0e0',
    marginBottom: 12,
  },
  searchInput: { flex: 1, fontSize: 14 },
  woTypesRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  woTypeBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderRadius: 8 },
  helperTextRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
});

export default AmazonStyleFilter;
