import { useNavigation } from '@react-navigation/native';
import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import useConvertToSystemTime from '../TimeConvertot/ConvertUtcToIst';
import { useSelector } from 'react-redux';
import { usePermissions } from '../GlobalVariables/PermissionsContext';

const getStatusStyles = (status) => {
  switch (status) {
    case 'Open': return { color: '#4CAF50', icon: 'folder-open' };
    case 'Hold': return { color: '#FFC107', icon: 'pause-circle' };
    case 'Cancelled': return { color: '#F44336', icon: 'times-circle' };
    case 'WIP': return { color: '#2196F3', icon: 'cogs' };
    case 'Closed': return { color: '#9E9E9E', icon: 'lock' };
    case 'Reopen': return { color: '#FF9800', icon: 'refresh' };
    case 'Completed': return { color: '#673AB7', icon: 'check-circle' };
    case 'Resolved': return { color: '#009688', icon: 'wrench' };
    case 'Working': return { color: '#3F51B5', icon: 'briefcase' };
    default: return { color: '#074B7C', icon: 'question-circle' };
  }
};

const DetailItem = ({ icon, label, color, nightMode }) => (
  <View style={styles.detailItem}>
    <Icon name={icon} size={12} color={color} style={{ marginRight: 6 }} />
    <Text style={[styles.infoText, { color: nightMode ? '#e0e0e0' : '#333' }]} numberOfLines={1}>
      {label}
    </Text>
  </View>
);

const ComplaintCard = ({ data, categroy, locations }) => {
  const navigation = useNavigation();
  const { nightMode } = usePermissions();
  const { color, icon } = getStatusStyles(data.status);
  const users = useSelector((state) => state.users.data);

  const createdByName = useMemo(() => {
    const user = users?.find((u) => u.user_id === data.created_by);
    return user?.name || '';
  }, [users, data.created_by]);

  const myCat = useMemo(() => {
    return categroy.find((cat) => cat.id === data.complaint_type) || '';
  }, [categroy, data.complaint_type]);

  const myLocation = Array.isArray(locations)
    ? locations.find((e) => e.id == data?.constant_society_id)
    : null;

  const colors = {
    bg: nightMode ? '#1e1e1e' : '#fff',
    text: nightMode ? '#e0e0e0' : '#333',
    muted: nightMode ? '#999' : '#666',
    border: nightMode ? '#333' : '#e0e0e0',
    tagBg: nightMode ? '#333' : '#e0f2fe',
    tagText: nightMode ? '#90cdf4' : '#1e40af',
  };

  const handlePress = () => {
    navigation.navigate('CloseComplaint', {
      complaint: data,
      category: myCat,
      creator: createdByName,
      location: myLocation,
    });
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      style={[styles.card, { borderColor: color, backgroundColor: colors.bg }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Icon name="file-text" size={14} color={colors.text} style={{ marginRight: 8 }} />
          <Text style={[styles.complaintNo, { color: colors.text }]}>{data.com_no}</Text>
        </View>
        <View style={[styles.statusContainer, { backgroundColor: color }]}>
          <Icon name={icon} size={12} color="#fff" style={{ marginRight: 4 }} />
          <Text style={styles.status}>{data.status}</Text>
        </View>
      </View>

      {/* Main Content */}
      <View style={styles.mainContent}>
        <Text numberOfLines={2} style={[styles.description, { color: colors.muted }]}>
          {data.description}
        </Text>
        {myCat?.name && (
          <View style={styles.categoryRow}>
            <Icon name="list-alt" size={12} color={colors.tagText} />
            <Text style={[styles.tag, { backgroundColor: colors.tagBg, color: colors.tagText }]}>
              {myCat.name}
            </Text>
          </View>
        )}
      </View>

      {/* Details Grid */}
      <View style={styles.detailsContainer}>
        {data?.resource?.location && (
          <DetailItem icon="map-marker" label={data.resource.location} color="#D32F2F" nightMode={nightMode} />
        )}
        {myLocation?.name && (
          <DetailItem icon="building" label={myLocation.name} color="#3f8ed8ff" nightMode={nightMode} />
        )}
        {data?.resource?.reference_unit_no && (
          <DetailItem icon="hashtag" label={`Ref: ${data.resource.reference_unit_no}`} color="#F57C00" nightMode={nightMode} />
        )}
        {data?.resource?.Name && (
          <DetailItem icon="wrench" label={data.resource.Name} color="#388E3C" nightMode={nightMode} />
        )}
        {data?.display_unit_no && (
          <DetailItem icon="map-pin" label={`D.Unit: ${data.display_unit_no}`} color="#7B1FA2" nightMode={nightMode} />
        )}
      </View>

      {/* Footer */}
      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <View style={styles.footerItem}>
          <Icon name="user" size={12} color={colors.muted} />
          <Text style={[styles.infoText, { color: colors.muted, marginLeft: 6 }]}>
            {createdByName}
          </Text>
        </View>
        <View style={styles.footerItem}>
          <Icon name="calendar" size={12} color={colors.muted} />
          <Text style={[styles.infoText, { color: colors.muted, marginLeft: 6 }]}>
            {useConvertToSystemTime(data.created_at)}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};


const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 14,
    marginVertical: 8,
    borderWidth: 1,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  complaintNo: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  status: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#fff',
  },
  mainContent: {
    marginBottom: 10,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  tag: {
    fontSize: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    fontWeight: '600',
    marginLeft: 6,
  },
  detailsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
    justifyContent: 'space-between',
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flexBasis: '48%', // Creates a two-column effect
    marginBottom: 6,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoText: {
    fontSize: 12,
  },
});

export default ComplaintCard;
