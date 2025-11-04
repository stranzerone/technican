import { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Modal,
  ActivityIndicator,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import FilterOptions from './WorkOrderFilter';
import CustomStyleFilter from './CustomFIlter';
import WorkOrderCard from './WorkOrderCards';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import Loader from '../LoadingScreen/AnimatedLoader';
import { fetchAllUsers } from '../../utils/Slices/UsersSlice';
import { fetchAllTeams } from '../../utils/Slices/TeamSlice';
import { useDispatch, useSelector } from 'react-redux';
import { usePermissions } from '../GlobalVariables/PermissionsContext';
import { workOrderService } from "../../services/apis/workorderApis";
import { fetchWorkOrders, removeWorkOrder } from '../../utils/Slices/WorkOrderSlice';
import DynamicPopup from '../DynamivPopUps/DynapicPopUpScreen';
import CustomDropdown from './delayDrop';
import moment from 'moment';
import { getCurrentLocation } from './geoLocation';
// Colors based on nightMode
const getColors = (nightMode) => ({
  header: nightMode ? '#2D3748' : '#074B7C',
  background: nightMode ? '#121212' : '#eceff1',
  card: nightMode ? '#1e1e1e' : '#ffffff',
  text: nightMode ? 'gray' : '#074B7C',
  icon: nightMode ? '#f8f9fa' : '#074B7C',
  button: nightMode ? '#2a2a2a' : '#f8f9fa',
  filterBg: nightMode ? '#333' : '#f8f9fa',
  noDataIcon: nightMode ? '#f8f9fa' : '#074B7C',
  whiteText: '#ffffff',
});

// Animated Work Order Card Component
const AnimatedWorkOrderCard = ({ workOrder, previousScreen, uuid, isRemoving, onRemoveComplete }) => {
  const slideAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isRemoving) {
      // Animate card sliding out to the left
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: -400, // Slide to left
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => {
        onRemoveComplete?.();
      });
    }
  }, [isRemoving]);

  return (
    <Animated.View
      style={{
        transform: [{ translateX: slideAnim }],
        opacity: opacityAnim,
      }}
    >
      <WorkOrderCard
        workOrder={workOrder}
        previousScreen={previousScreen}
        uuid={uuid}
      />
    </Animated.View>
  );
};

// New Item Indicator Component
const NewItemIndicator = ({ isVisible, uuid }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    if (isVisible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();

      // Auto hide after 3 seconds
      setTimeout(() => {
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start();
      }, 3000);
    }
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <Animated.View
      style={[
        styles.newItemIndicator,
        {
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
        },
      ]}
    >
      <Icon name="plus-circle" size={16} color="#4CAF50" />
      <Text style={styles.newItemText}>
        {uuid ? "Refreshing List" : "Updated List"}
      </Text>
    </Animated.View>

  );
};

const WorkOrderPage = ({ route }) => {
  const qrValue = route?.params?.qrValue || null;
  const wotype = route?.params?.wotype || null;
  const screenType = route?.params?.params?.screenType || "OW";

  const [filterVisible, setFilterVisible] = useState(false);
  const [selectedCustomFilter, setSelectedCustomFilter] = useState({
    "filter": "OPEN",
    "flag": "No Delay",
    "date": "Today",
    "from": moment().format('YYYY-MM-DD'),
    "to": moment().format('YYYY-MM-DD'),
    
  });
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [inputNumber, setInputNumber] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [flag, setFlag] = useState(false);
  const [pageNo, setPageNo] = useState(0);
  const [hasMoreData, setHasMoreData] = useState(true);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [removingItems, setRemovingItems] = useState(new Set());
  const [showNewItemIndicator, setShowNewItemIndicator] = useState(false);
  const prevQrValueRef = useRef(null);
  const [selectedFlag, setSelectedFlag] = useState("No Delay");
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [CustomFilterVisible, setCustomFilterVisible] = useState(false);
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const users = useSelector((state) => state.users.data);
  const teams = useSelector((state) => state.teams.data);
  const redWo = useSelector((state) => state.workOrders.data.data)
  const [workOrders, setWorkOrders] = useState([]);
  const [popupModel, setPopUpModel] = useState({});
  const { ppmAsstPermissions, ppmWorkorder, nightMode, isOffline,setMyCordinates } = usePermissions();
  const colors = getColors(nightMode);
  useEffect(() => {
    if (!users?.length || !teams?.length) {
      // dispatch(fetchAllTeams());
      // dispatch(fetchAllUsers());
    }
  }, []);

  const getWorkOrderId = (workOrder) => {
    return workOrder.wo?.['Sequence No'] || workOrder.id || JSON.stringify(workOrder);
  };

  const compareWorkOrders = (oldOrders, newOrders) => {
    const oldIds = new Set(oldOrders.map(getWorkOrderId));
    const newIds = new Set(newOrders.map(getWorkOrderId));

    const removedIds = [...oldIds].filter(id => !newIds.has(id));
    const addedOrders = newOrders.filter(order => !oldIds.has(getWorkOrderId(order)));

    return { removedIds, addedOrders };
  };

  const fetchData = async (page = 0, isLoadMore = false) => {
    if (isLoadMore) {
      setLoadingMore(true);
    } else {
      setLoading(true);
      // await new Promise(resolve => setTimeout(resolve, 2000)); // wait 2 seconds
      if (selectedCustomFilter.filter == "OPEN" && !qrValue) {
        // setLoading(false);
      }
    }


    try {
      let response = null;
      if (qrValue) {
        switch (screenType) {
          case "OW":
            if (wotype === "AS") {
              setShowNewItemIndicator(true)
              const wo = await workOrderService.getAssetWorkOrder(qrValue, selectedCustomFilter.filter, page, selectedCustomFilter.flag, selectedCustomFilter.from, selectedCustomFilter.to);
              const merged = [...wo.data];

              if (isLoadMore) {
                setWorkOrders(prev => [...prev, ...merged]);
              } else {
                handleDataUpdate(merged || []);
              }
              setHasMoreData(merged?.length > 9);
            } else {
              setShowNewItemIndicator(true)
              const wo = await workOrderService.getLocationWorkOrder(qrValue, selectedCustomFilter.filter, page, selectedCustomFilter.flag, selectedCustomFilter.from, selectedCustomFilter.to);
              const merged = [...wo.data];

              if (isLoadMore) {
                setWorkOrders(prev => [...prev, ...merged]);
              } else {
                handleDataUpdate(merged || []);
              }
              setHasMoreData(merged?.length > 9);
            }
            break;
          case "ME":
            response = await getEscalations(page);
            break;
        }
        if (response) {
          if (isLoadMore) {
            setWorkOrders(prev => [...prev, ...(response || [])]);
          } else {
            handleDataUpdate(response || []);
          }
          setHasMoreData(response?.length === 20 || response?.length === 20);
        }
      } else {
        if (screenType === "OW") {
          // if(!page && isOffline){
          //   dispatch(fetchWorkOrders())

          //   if(redWo?.length > 0 && filteredWorkOrders?.length < 1 && !qrValue){
          //   setWorkOrders(redWo)
          //   setLoading(false);

          //   }
          // }
          response = await workOrderService.getAllWorkOrders(selectedCustomFilter.filter, selectedCustomFilter.flag, page,selectedCustomFilter.from,selectedCustomFilter.to);
          if (isLoadMore) {
            setWorkOrders(prev => [...prev, ...(response.data || [])]);
          } else {
            handleDataUpdate(response.data || []);
          }

          setHasMoreData(response.data?.length === 20);
        }
      }
    } catch (err) {
      console.error("Error fetching data:", err.message || "Something went wrong");
    } finally {
      setLoading(false);
      setShowNewItemIndicator(false)
      setLoadingMore(false);
      setRefreshing(false);
      setIsInitialLoad(false);
    }
  };

  const handleDataUpdate = (newData) => {
    if (isInitialLoad) {
      setWorkOrders(newData);
      return;
    }

    const { removedIds, addedOrders } = compareWorkOrders(workOrders, newData);

    // Handle removed items with animation
    if (removedIds?.length > 0) {
      setRemovingItems(new Set(removedIds));
      // removedIds?.map((i)=>{
      //   dispatch(removeWorkOrder(i))
      // })
      // // After animation completes, update the data
      setTimeout(() => {
        setWorkOrders(newData);
        setRemovingItems(new Set());
      }, 300);
    } else {
      // No items removed, just update normally
      setWorkOrders(newData);
    }

    // Show indicator for new items
    if (addedOrders?.length > 0 && !isInitialLoad) {
      setShowNewItemIndicator(true);
      setTimeout(() => setShowNewItemIndicator(false), 3000);
    }
  };

  useFocusEffect(
    useCallback(() => {
      setPageNo(0);
      setHasMoreData(true);
      // if(selectedFilter ===  "OPEN" && isOffline && !qrValue){
      //   if(redWo?.length >0 && filteredWorkOrders.length < 1 ){
      // setWorkOrders(redWo)
      // setLoading(false);

      //   }
      // }
      fetchData(0, false);
    }, [qrValue, wotype, selectedFlag, selectedCustomFilter])
  );
  const setCordinates=(data)=>{
    console.log(data,'this is data')
setMyCordinates(data)
  }
  useEffect(() => {
    if (prevQrValueRef.current !== qrValue) {
      prevQrValueRef.current = qrValue;
      setLoading(true); // Show loader
      setWorkOrders([]); // Clear old data
      setPageNo(0);
      setHasMoreData(true);
      setIsInitialLoad(true);
      fetchData(0, false);
    }
    getCurrentLocation(setCordinates)
  }, [qrValue]);


  const permissionToAdd =
    ppmWorkorder.some((p) => p.includes('C')) &&
    (ppmAsstPermissions?.some((p) => p.includes('R')) || qrValue);


  const applyCustomFilter = (data) => {
    setSelectedCustomFilter(data);
    setCustomFilterVisible(false);
    setPageNo(0);
    setHasMoreData(true);
    setIsInitialLoad(true); // Reset initial load state for new filter
  };

  const onRefresh = () => {
    setRefreshing(true);
    setPageNo(0);
    setHasMoreData(true);
    fetchData(0, false);
  };


  const handleLoadMore = () => {
    if (!loadingMore && hasMoreData && workOrders?.length > 0) {
      const nextPage = pageNo + 1;
      setPageNo(nextPage);
      fetchData(nextPage, true);
    }
  };

  const renderFooter = () => {
    if (!loadingMore) return null;

    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={colors.icon} />
        <Text style={[styles.loadingText, { color: colors.text }]}>Loading more...</Text>
      </View>
    );
  };

  const renderWorkOrderItem = ({ item, index }) => {
    const itemId = getWorkOrderId(item);
    const isRemoving = removingItems.has(itemId);

    return (
      <AnimatedWorkOrderCard
        workOrder={item}
        previousScreen="Work Orders"
        uuid={qrValue}
        isRemoving={isRemoving}
        onRemoveComplete={() => {
          // This will be called when animation completes
        }}
      />
    );
  };
  // position for dropdown - adjust to your layout or measure dynamically
  const dropdownPosition = { top: 120, left: 10, width: 140 };


  const handleAddClick = () => {
    if (!isOffline) {
      setPopUpModel({
        visible: true,
        type: "error",
        message: "You are currently offline. Please connect to the internet to add a new work order.",
      })
    } else
      navigation.navigate('AddWo', {
        qr: "no",
        type: null,
        screenType,
        uuid: qrValue,
      });
  }
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View className="flex flex-row items-center justify-between p-3 mt-1 rounded-md shadow-md"
        style={{ backgroundColor: colors.header }}>
        {/* Left: Flag & Filter */}
        <View className="flex flex-row items-center space-x-3">
          {/* <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.button, borderColor: 'gray' }]}
            onPress={() => setDropdownVisible(true)}
      >
            <Icon name="flag" size={17} color={flag ? 'red' : colors.icon} />
      </TouchableOpacity> */}

          <TouchableOpacity
            onPress={() => setCustomFilterVisible(true)}
            style={[styles.button, { backgroundColor: colors.filterBg }]}
          >
            <Icon name="filter" size={17} color={colors.icon} />
            <Text style={{ color: colors.icon, marginLeft: 5 }}>Filter</Text>
          </TouchableOpacity>

        </View>


        {/* Center: Status */}
        <View style={{ alignItems: "center" }}>
          <Text style={{ color: colors.whiteText, fontWeight: "600", fontSize: 18 }}>
            {selectedCustomFilter.filter}
          </Text>
          <Text style={{ color: colors.whiteText, fontSize: 12, opacity: 0.5, textAlign: "center" }}>
            {`   `}({selectedCustomFilter.flag})--{selectedCustomFilter.date}
          </Text>
          
        </View>

        {/* Right: Add Button */}
        {ppmWorkorder.some((p) => p.includes('C')) && (
          <TouchableOpacity
            onPress={handleAddClick}
            disabled={!permissionToAdd}
            style={[
              styles.button,
              {
                backgroundColor: permissionToAdd ? '#fff' : '#ccc',
                flexDirection: 'row',
              },
            ]}
          >
            <Icon name="plus" size={17} color={permissionToAdd ? '#074B7C' : 'gray'} />
            <Text style={{ marginLeft: 5, color: permissionToAdd ? '#074B7C' : 'gray' }}>
              Add
            </Text>
          </TouchableOpacity>
        )}
      </View>
      <CustomDropdown
        nightMode={nightMode}
        visible={dropdownVisible}
        selectedValue={selectedFlag}
        onSelect={(val) => { setSelectedFlag(val); setIsInitialLoad(true); }}
        onClose={() => setDropdownVisible(false)}
        dropdownPos={dropdownPosition}
      />

      {/* New Item Indicator */}
      <NewItemIndicator isVisible={showNewItemIndicator} uuid={qrValue} />

      {loading && isInitialLoad ? (
        <View style={styles.loaderContainer}>
          <Loader />
        </View>
      ) : workOrders?.length === 0 ? (
        <View style={styles.noRecordsContainer}>
          <Icon name="exclamation-circle" size={50} color={colors.noDataIcon} />
          <Text style={[styles.noRecordsText, { color: colors.noDataIcon }]}>No Work Order Found</Text>
        </View>
      ) : (
        <FlatList
          data={workOrders}
          keyExtractor={(item, index) => `${getWorkOrderId(item)}-${index}`}
          renderItem={renderWorkOrderItem}
          contentContainerStyle={styles.contentContainer}
          refreshing={refreshing}
          onRefresh={onRefresh}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.1}
          ListFooterComponent={renderFooter}
          removeClippedSubviews={false} // Prevent issues with animations
        />
      )}

      {/* Custom Style Filter */}
      <CustomStyleFilter
        visible={CustomFilterVisible}
        onClose={() => setCustomFilterVisible(false)}
        selectedFilter={selectedCustomFilter.filter}
        selectedFlag={selectedCustomFilter.flag}
        selectedDate={selectedCustomFilter.date}
        onApplyFilter={applyCustomFilter}
        nightMode={nightMode}
      />

      {
        popupModel.visible &&
        <DynamicPopup
          visible={popupModel.visible}
          type={popupModel.type}
          message={popupModel.message}
          onOk={() => setPopUpModel({ visible: false })}
          onClose={() => setPopUpModel({ visible: false })}
        />
      }
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noRecordsContainer: {
    flex: 1,
    justifyContent: 'center',
    marginBottom: 30,
    alignItems: 'center',
  },
  noRecordsText: {
    fontSize: 18,
    marginTop: 20,
    fontWeight: 'bold',
  },
  contentContainer: {
    paddingHorizontal: 15,
  },
  button: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 8,
    fontSize: 14,
  },
  newItemIndicator: {
    position: 'absolute',
    top: 80,
    right: 20,
    backgroundColor: '#E8F5E8',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 1000,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  newItemText: {
    color: '#4CAF50',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 6,
  },
});

export default WorkOrderPage;