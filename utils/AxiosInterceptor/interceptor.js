import NetInfo from "@react-native-community/netinfo";
import { addToQueue, readFromFile } from "../../offline/fileSystem/fileOperations";
import Toast from "react-native-toast-message";
import { APP_ID } from "@env"
import AsyncStorage from "@react-native-async-storage/async-storage";
// Utility: map workorder UUIDs to { as: {}, st: {}, wo }


// Utility: map all workorders


export const Interceptor = {
  request: async (url, method, data, headers, params, formdata) => {
    const netState = await NetInfo.fetch();
    const isOffline = !netState.isConnected;
    const ch_maps = await readFromFile('ch_maps');
    const ch_workorders = await readFromFile('ch_workorders');
    const ch_instructions = await readFromFile('ch_instructions');


const mapAllWorkorders = (Status = "OPEN", flag, from, to) => {
  const now = new Date();

  // Normalize from/to dates to midnight for accurate date comparison
  const fromDate = from ? new Date(from + "T00:00:00") : null;
  const toDate = to ? new Date(to + "T23:59:59") : null;

  return Object.values(ch_workorders)
    .filter(wo => {
      const dueStr = wo["Due Date"];
      if (!dueStr) return false;
      // Convert "2025-08-16 16:24:16" or "2025-08-16" safely to Date
      const dueDate = new Date(dueStr.replace(" ", "T"));

      // If invalid date, skip
      if (isNaN(dueDate.getTime())) return false;

      // Compare only dates (ignore time if not needed)
      const withinRange = fromDate && toDate
        ? dueDate >= fromDate && dueDate <= toDate && dueDate <= now
        : dueDate <= now;

      if (!withinRange && fromDate && toDate) return false;
      if (wo.Status !== Status) return false;
      // if (wo.object_type === "HK") return false;

      // Handle flag logic
      if (flag !== undefined) {
        if (flag && !wo.flag_delay) return false;
        if (!flag && wo.flag_delay) return false;
      }

      return true;
    })
    // .map(wo => ({
    // wo
    // }));
};


    const excludedOfflineRoutes = [
      { route: '/v3/workorder', method: 'POST' },
      { route: '/v3/breakdown', method: "POST" },
      { route: '/v3/action/createwofrompm', method: "POST" },
      { route: '/addComplaint', method: "POST" }
    ];

const mapWorkorders = (ids = [], Status = "OPEN", flag, from, to) => {
  const now = new Date();
  const fromDate = from ? new Date(from + "T00:00:00") : null;
  const toDate = to ? new Date(to + "T23:59:59") : null;
  return ids
    .map(id => {
      const wo = ch_workorders[id];
      if (!wo) return null;

      if (wo.Status?.toUpperCase() !== Status.toUpperCase()) return null;

      if (flag !== undefined) {
        const flagBool = flag === true || flag === "true";
        if (flagBool && !wo.flag_delay) return null;
        if (!flagBool && wo.flag_delay) return null;
      }

      const dueStr = wo["Due Date"] || wo["due_date"];
      if (!dueStr) return null;

      const dueDate = new Date(dueStr.replace(/ /g, "T"));
      if (isNaN(dueDate)) return null;

      const withinRange =
        (!fromDate || dueDate >= fromDate) &&
        (!toDate || dueDate <= toDate) &&
        dueDate <= now;

      if (!withinRange) return null;

      return  wo ;
    })
    .filter(Boolean);
};



    // if (!isOffline) {
    if (!isOffline) {

      const userInfo = await AsyncStorage.getItem('userInfo');
      const loggedInUser = JSON.parse(userInfo);
      const roleId = loggedInUser?.data?.role_id ?? null;

      let modUrl = url;

      // Check if url already has query parameters
      if (modUrl.includes('?')) {
        modUrl += `&group-id=${roleId}&app_id=${APP_ID}`;
      } else {
        modUrl += `?group-id=${roleId}&app_id=${APP_ID}`;
      }

      return { url: modUrl, method, data, headers };
    }

    // Handle GET
    if (method === "GET") {
      const responseTemplate = {
        status: 'success',
        fromCache: true,
        message: 'matching data found from offline cache',
        data: [],
      };

      switch (true) {


        case url.includes('/v4/wohk/filter'):
          const selectedFilter = params?.Status?.toString();
          const page = params?.page_no?.toString()
          const flagFilter = params?.flag_delay
          const from = params?.from
          const to = params?.to
          if(params?.asset_uuid){
                  const assetIDs = ch_maps[params?.asset_uuid.toString()] || [];    
                return { ...responseTemplate, data: mapWorkorders(assetIDs, selectedFilter, flagFilter,from,to)};
                }
          if(params?.location_uuid){
                 const locationIDs = ch_maps[params?.location_uuid.toString()];         
            return { ...responseTemplate, data: mapWorkorders(locationIDs,selectedFilter, flagFilter, from, to) };

                }
          return { ...responseTemplate, data: mapAllWorkorders(selectedFilter, flagFilter,from,to) };

        // case url.includes('/v4/workorder/assigned/asset?'):
        //   const assetBreakdown = params?.breakdown
        //   const assetIDKey = params?.asset_uuid?.toString(); // Ensure key is string
        //   const assetIDs = ch_maps[assetIDKey] || [];
        //   const assetStatus = params?.Status
        //   const assetFlag = params?.flag_delay
        //   const AssetPage = params?.page_no?.toString()
        //   const assetFrom = params?.from
        //   const assetTo = params?.to

       
        //   return { ...responseTemplate, data: mapWorkorders(assetIDs, assetBreakdown, assetStatus, assetFlag,assetFrom,assetTo)};

        // case url.includes('/v3/workorder/assigned/location'):
        //   const locationIDKey = params?.location_uuid?.toString(); // Ensure key is string
        //   const locationBreakdown = params?.breakdown
        //   const locationIDs = ch_maps[locationIDKey];
        //   const locationStatus = params?.Status
        //   const locationFlag = params?.flag_delay
        //   const LocationPage = params?.page_no?.toString()
        //   const locationFrom = params?.from
        //   const locationTo = params?.to

        //   return { ...responseTemplate, data: mapWorkorders(locationIDs, locationBreakdown, locationStatus, locationFlag, locationFrom, locationTo) };

        case url.includes('/v3/insts'):
          if (ch_workorders[params.ref_uuid]) {
            return {
              ...responseTemplate,
              data: ch_instructions[params.ref_uuid] || [],
            };
          } else {
            return {
              ...responseTemplate,
              data: ch_instructions[params.ref_uuid] || [],
              isEmpty: true
            };
          }
        case url.includes('/staff/mycomplaints'):
          const data = await readFromFile('complaints')
          return { ...responseTemplate, data: data || [] };

        default:
          break;
      }

      return {
        status: 'success',
        fromCache: true,
        data: [],
        message: 'No matching offline cache or data not found',
      };
    }

    else if (method !== "GET") {
      const isExcluded = excludedOfflineRoutes.some(item =>
        url.includes(item.route) && method === item.method
      );
      if (isExcluded) {
        Toast.show({
          type: 'error',
          text1: 'OOPS! You are Offline',
          text2: 'Please connect to the internet to perform this action.',
          position: 'top',
        });

        return {
          status: 'error',
          fromCache: true,
          message: 'Offline action not allowed for this route',
        };
      }


      try {
        await addToQueue("queueData", {
          id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`, // unique id
          url,
          method,
          payload: data,
          formdata
        });

        return {
          status: 'success',
          fromCache: true,
          message: 'Request queued successfully (offline mode)',
        };
      } catch (err) {
        return {
          status: 'error',
          fromCache: true,
          message: 'Failed to queue request',
          error: err.message,
        };
      }
    }

    // Default fallback
    return {
      status: 'success',
      fromCache: true,
      data: [],
      message: 'Offline request type not handled',
    };
  }
};









//  const isExcluded = excludedRoutes.some(route => url?.includes(route));
//       if (!isExcluded && roleId && !url.includes('group-id=')) {
//         const separator = url.includes('?') ? '&' : '?';
//         url = `${url}${separator}group-id=${roleId}`;
//       }

//       const isFormData = options.body instanceof FormData;
//       if(isFormData){
//         console.log("is formData")

//       }


//       // Let browser set Content-Type for FormData
//       const headers = {
//         ...(!isFormData ? { 'Content-Type': 'application/json' } : {}),
//         ...options.headers,
//       };

//       const config = {
//         ...options,
//         headers,
//       };

//       return originalFetch(url, config);