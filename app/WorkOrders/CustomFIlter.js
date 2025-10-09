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
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import moment from 'moment';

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
  const [fromPickerOpen, setFromPickerOpen] = useState(false);
  const [toPickerOpen, setToPickerOpen] = useState(false);
  const [fromDateObj, setFromDateObj] = useState(null);
  const [toDateObj, setToDateObj] = useState(null);
  const [workorderQuery, setWorkorderQuery] = useState('');
  const [assetOpt, setAssetOpt] = useState('Any');
  const [locationOpt, setLocationOpt] = useState('Any');
  const [pmOpt, setPmOpt] = useState('Any');
  const [teamOpt, setTeamOpt] = useState('Any');
  const [assetOpen, setAssetOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [pmOpen, setPmOpen] = useState(false);
  const [teamOpen, setTeamOpen] = useState(false);

  const dummyAsset = ['Any', 'Asset A', 'Asset B', 'Asset C'];
  const dummyLocation = ['Any', 'Building 1', 'Building 2', 'Yard'];
  const dummyPm = ['Any', 'PM Type 1', 'PM Type 2'];
  const dummyTeam = ['Any', 'Team Alpha', 'Team Beta'];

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
    sidebarBg: nightMode ? '#2a2a2a' : '#f5f5f5',
    sidebarActive: nightMode ? '#3a3a3a' : '#e8e8e8',
  };

  useEffect(() => {
    if (visible) {
      setLocalFilter(selectedFilter || 'OPEN');
      setLocalFlag(selectedFlag || 'No Delay');
      setLocalDate(selectedDate || 'all');
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
        Animated.timing(overlayAnim, { toValue: 1, duration: 300, useNativeDriver: false }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: -width, duration: 300, useNativeDriver: true }),
        Animated.timing(overlayAnim, { toValue: 0, duration: 300, useNativeDriver: false }),
      ]).start();
    }
  }, [visible]);

  const handleApply = () => {
    let from = null;
    let to = null;
    if (localDate === 'Today') {
      from = moment().format('YYYY-MM-DD');
      to = moment().format('YYYY-MM-DD');
    } else if (localDate === 'Yesterday') {
      from = moment().subtract(1, 'day').format('YYYY-MM-DD');
      to = moment().format('YYYY-MM-DD');
    } else if (localDate === 'custom') {
      from = customDateFrom ? moment(customDateFrom).format('YYYY-MM-DD') : '';
      to = customDateTo ? moment(customDateTo).format('YYYY-MM-DD') : '';
    }

    onApplyFilter?.({
      filter: localFilter,
      flag: localFlag,
      date: localDate,
      from,
      to,
      workorderQuery,
      workorderFilters: { asset: assetOpt, location: locationOpt, pm: pmOpt, team: teamOpt },
    });
    onClose?.();
  };

  const handleReset = () => {
    setLocalFilter('OPEN');
    setLocalFlag('No Delay');
    setLocalDate('all');
    setCustomDateFrom('');
    setCustomDateTo('');
    setWorkorderQuery('');
    setAssetOpt('Any');
    setLocationOpt('Any');
    setPmOpt('Any');
    setTeamOpt('Any');
  };

  const InlineDropdown = ({ label, value, open, setOpen, options, onSelect }) => (
    <View style={{ marginTop: 12 }}>
      <Text style={[styles.dropdownLabel, { color: colors.textSecondary }]}>{label}</Text>
      <View>
        <TouchableOpacity
          style={[styles.dropdownBox, { borderColor: colors.border, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 10 }]}
          onPress={() => setOpen(!open)}
        >
          <Text style={{ color: colors.text, fontSize: 14 }}>{value}</Text>
          <Icon name={open ? 'chevron-up' : 'chevron-down'} size={14} color={colors.textSecondary} />
        </TouchableOpacity>
        {open && (
          <View style={[styles.inlineMenu, { borderColor: colors.border, backgroundColor: colors.surface }]}>
            {options.map((opt) => (
              <TouchableOpacity key={opt} style={styles.inlineItem} onPress={() => { onSelect(opt); setOpen(false); }}>
                <Text style={{ color: colors.text, fontSize: 14 }}>{opt}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
    </View>
  );

  const renderStatusSection = () => (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Status</Text>
      <View style={styles.optionsContainer}>
        {['OPEN', 'STARTED', 'COMPLETED', 'HOLD', 'CANCELLED', 'REOPEN'].map((status) => (
          <TouchableOpacity
            key={status}
            style={[styles.optionButton, { backgroundColor: localFilter === status ? colors.active : 'transparent', borderColor: localFilter === status ? colors.primary : colors.border }]}
            onPress={() => setLocalFilter(status)}
          >
            <Text style={[styles.optionText, { color: localFilter === status ? colors.primary : colors.text, fontWeight: localFilter === status ? '600' : '400' }]}>{status}</Text>
            {localFilter === status && <Icon name="check" size={16} color={colors.primary} style={styles.checkIcon} />}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderFlagSection = () => (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Flag</Text>
      <View style={styles.optionsContainer}>
        {['No Delay', 'Delayed', 'All'].map((flag) => (
          <TouchableOpacity
            key={flag}
            style={[styles.optionButton, { backgroundColor: localFlag === flag ? colors.active : 'transparent', borderColor: localFlag === flag ? colors.primary : colors.border }]}
            onPress={() => setLocalFlag(flag)}
          >
            <Text style={[styles.optionText, { color: localFlag === flag ? colors.primary : colors.text, fontWeight: localFlag === flag ? '600' : '400' }]}>{flag}</Text>
            {localFlag === flag && <Icon name="check" size={16} color={colors.primary} style={styles.checkIcon} />}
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
            style={[styles.optionButton, { backgroundColor: localDate === date ? colors.active : 'transparent', borderColor: localDate === date ? colors.primary : colors.border }]}
            onPress={() => setLocalDate(date)}
          >
            <Text style={[styles.optionText, { color: localDate === date ? colors.primary : colors.text, fontWeight: localDate === date ? '600' : '400' }]}>{date}</Text>
            {localDate === date && <Icon name="check" size={16} color={colors.primary} style={styles.checkIcon} />}
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          style={[styles.optionButton, { backgroundColor: localDate === 'custom' ? colors.active : 'transparent', borderColor: localDate === 'custom' ? colors.primary : colors.border }]}
          onPress={() => setLocalDate('custom')}
        >
          <Text style={[styles.optionText, { color: localDate === 'custom' ? colors.primary : colors.text, fontWeight: localDate === 'custom' ? '600' : '400' }]}>Custom Date</Text>
          {localDate === 'custom' && <Icon name="check" size={16} color={colors.primary} style={styles.checkIcon} />}
        </TouchableOpacity>

        {localDate === 'custom' && (
          <View style={styles.customDateContainer}>
            <View style={styles.dateInputRow}>
              <Text style={[styles.dateLabel, { color: colors.textSecondary }]}>From:</Text>
              <TouchableOpacity style={[styles.dateInput, { borderColor: colors.border, backgroundColor: colors.surface, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]} onPress={() => setFromPickerOpen(true)}>
                <Text style={{ color: customDateFrom ? colors.text : colors.textSecondary }}>{customDateFrom || 'Select Date'}</Text>
                <Icon name="calendar" size={16} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <View style={styles.dateInputRow}>
              <Text style={[styles.dateLabel, { color: colors.textSecondary }]}>To:</Text>
              <TouchableOpacity style={[styles.dateInput, { borderColor: colors.border, backgroundColor: colors.surface, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]} onPress={() => setToPickerOpen(true)}>
                <Text style={{ color: customDateTo ? colors.text : colors.textSecondary }}>{customDateTo || 'Select Date'}</Text>
                <Icon name="calendar" size={16} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            {fromPickerOpen && (
              <DateTimePicker
                value={fromDateObj || new Date()}
                mode="date"
                display="default"
                onChange={(e, d) => { setFromPickerOpen(false); if (d) { setFromDateObj(d); setCustomDateFrom(format(d, 'yyyy-MM-dd')); } }}
              />
            )}
            {toPickerOpen && (
              <DateTimePicker
                value={toDateObj || new Date()}
                mode="date"
                display="default"
                onChange={(e, d) => { setToPickerOpen(false); if (d) { setToDateObj(d); setCustomDateTo(format(d, 'yyyy-MM-dd')); } }}
              />
            )}
          </View>
        )}
      </View>
    </View>
  );

  const renderWorkorderSection = () => (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Workorder</Text>
      <View style={{ marginTop: 8 }}>
        <View style={styles.searchBar}>
          <Icon name="search" size={16} color={colors.textSecondary} style={{ marginRight: 8 }} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.text, fontSize: 14 }}>{workorderQuery || 'Search by any field'}</Text>
          </View>
        </View>
        <InlineDropdown label="Asset" value={assetOpt} open={assetOpen} setOpen={(o) => { setAssetOpen(o); setLocationOpen(false); setPmOpen(false); setTeamOpen(false); }} options={dummyAsset} onSelect={setAssetOpt} />
        <InlineDropdown label="Location" value={locationOpt} open={locationOpen} setOpen={(o) => { setLocationOpen(o); setAssetOpen(false); setPmOpen(false); setTeamOpen(false); }} options={dummyLocation} onSelect={setLocationOpt} />
        <InlineDropdown label="PM" value={pmOpt} open={pmOpen} setOpen={(o) => { setPmOpen(o); setAssetOpen(false); setLocationOpen(false); setTeamOpen(false); }} options={dummyPm} onSelect={setPmOpt} />
        <InlineDropdown label="Team" value={teamOpt} open={teamOpen} setOpen={(o) => { setTeamOpen(o); setAssetOpen(false); setLocationOpen(false); setPmOpen(false); }} options={dummyTeam} onSelect={setTeamOpt} />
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
      // case 'workorder':
      //   return renderWorkorderSection();
      default:
        return renderStatusSection();
    }
  };

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
      <View style={styles.modalContainer}>
        <Animated.View style={[styles.overlay, { opacity: overlayAnim, backgroundColor: '#00000090' }]}>
          <TouchableOpacity style={{ flex: 1 }} onPress={onClose} activeOpacity={1} />
        </Animated.View>
        <Animated.View style={[styles.filterPanel, { transform: [{ translateX: slideAnim }], backgroundColor: colors.background }]}>
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>Filter Work Orders</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Icon name="times" size={20} color={colors.text} />
            </TouchableOpacity>
          </View>
          <View style={styles.mainContent}>
            <View style={[styles.sidebar, { backgroundColor: colors.sidebarBg }]}>
              {[
                { key: 'status', label: 'Status', icon: 'list' },
                { key: 'flag', label: 'Flag', icon: 'flag' },
                { key: 'date', label: 'Date', icon: 'calendar' },
                // { key: 'workorder', label: 'Workorder', icon: 'sliders' },
              ].map((tab) => (
                <TouchableOpacity key={tab.key} style={[styles.sidebarItem, { backgroundColor: activeSection === tab.key ? colors.sidebarActive : 'transparent', borderLeftColor: activeSection === tab.key ? colors.primary : 'transparent' }]} onPress={() => setActiveSection(tab.key)}>
                  <Icon name={tab.icon} size={18} color={activeSection === tab.key ? colors.primary : colors.textSecondary} style={styles.sidebarIcon} />
                  <Text style={[styles.sidebarText, { color: activeSection === tab.key ? colors.primary : colors.textSecondary, fontWeight: activeSection === tab.key ? '600' : '400' }]}>{tab.label}</Text>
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
  modalContainer: { flex: 1 },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  filterPanel: { position: 'absolute', top: 0, left: 0, width: width, height: '100%' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1 },
  headerTitle: { fontSize: 18, fontWeight: '600' },
  closeButton: { padding: 8 },
  mainContent: { flex: 1, flexDirection: 'row' },
  sidebar: { width: 120, borderRightWidth: 1, borderRightColor: '#e0e0e0' },
  sidebarItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 16, borderLeftWidth: 3, borderLeftColor: 'transparent' },
  sidebarIcon: { marginRight: 8 },
  sidebarText: { fontSize: 14 },
  contentArea: { flex: 1 },
  content: { flex: 1, paddingHorizontal: 20, paddingTop: 16 },
  section: { marginTop: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 16 },
  optionsContainer: { gap: 12 },
  optionButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, borderRadius: 8, borderWidth: 1, backgroundColor: 'transparent' },
  optionText: { fontSize: 14 },
  checkIcon: { marginLeft: 8 },
  customDateContainer: { marginTop: 16, padding: 16, borderRadius: 8, borderWidth: 1, borderColor: '#dde6f9', backgroundColor: '#eef3fd' },
  dateInputRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  dateLabel: { fontSize: 14, width: 50, marginRight: 12 },
  dateInput: { flex: 1, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 6, borderWidth: 1 },
  footer: { flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 16, borderTopWidth: 1, gap: 12 },
  resetButton: { flex: 1, paddingVertical: 14, borderRadius: 8, borderWidth: 1, alignItems: 'center' },
  resetButtonText: { fontSize: 14, fontWeight: '500' },
  applyButton: { flex: 2, paddingVertical: 14, borderRadius: 8, alignItems: 'center' },
  applyButtonText: { fontSize: 14, fontWeight: '600' },
  dropdownLabel: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
  dropdownBox: { borderWidth: 1, borderRadius: 8 },
  inlineMenu: { borderWidth: 1, borderRadius: 8, marginTop: 6, overflow: 'hidden' },
  inlineItem: { paddingHorizontal: 12, paddingVertical: 10 },
  searchBar: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, borderColor: '#e0e0e0' },
});

export default AmazonStyleFilter;


