import AsyncStorage from "@react-native-async-storage/async-storage";
import { ApiCommon } from "../ApiCommon";
import { Util } from "../Util";
import { API_URL, API_URL3, API_URL2, APP_VERSION_CODE, APP_ID_ONE_SIGNAL } from "@env";
import { Common } from "../Common";
import { OneSignal } from 'react-native-onesignal';
import { updateInstructionInFile, updateWorkOrderInFile } from "../../offline/fileSystem/fileOperations";
import * as ImageManipulator from "expo-image-manipulator";
import * as FileSystem from "expo-file-system";
import moment from "moment";

export const workOrderService = {



  getSiteInfo: async () => {
    const user = await Common.getLoggedInUser()
    const params = {

      "user-id": user?.data.id,
      'api-token': user?.data?.api_token,
    };
    const url = workOrderService.appendParamsInUrl(`${API_URL2}/linkedsites`, params);
    const headers = await Util.getCommonAuth()
    const response = await ApiCommon.getReq(url, headers);
    if (response.data) {
      const data = response.data[user.data.societyId].ppm_site.uuid;
      await AsyncStorage.setItem('societyInfo', JSON.stringify(data));
      return data


    } else {
      return false
    }


  },


  getStatuesUuid: async () => {
    const user = await Common.getLoggedInUser()

    const params = {
      "site_id": user.data.societyId,
      "user-id": user.data.id,
      "api-token": user.data.api_token,
    };

    const url = workOrderService.appendParamsInUrl(`${API_URL}/v3/status?`, params);
    const headers = await Util.getCommonAuth()
    return await ApiCommon.getReq(url, headers);



  },


  getAllTeams: async (siteUuId) => {
    const user = await Common.getLoggedInUser()
    const params = {
      site_uuid: siteUuId,
      "user-id": user.data.id,
      "api-token": user.data.api_token,
    };
    const url = workOrderService.appendParamsInUrl(`${API_URL}/v3/teams?`, params);
    const headers = await Util.getCommonAuth()
    return await ApiCommon.getReq(url, headers);
  },



  getAllUsers: async () => {
    const user = await Common.getLoggedInUser()
    const params = {
      "user-id": user.data.id,
      "api-token": user.data.api_token,
    };

    const url = workOrderService.appendParamsInUrl(`${API_URL2}/nonresidents`, params);
    const headers = await Util.getCommonAuth()
    const response = await ApiCommon.getReq(url, headers);
    return response
  },


  getCategories: async () => {
    const societyInfo = await AsyncStorage.getItem('societyInfo');
    const site_uuid = JSON.parse(societyInfo);
    const user = await Common.getLoggedInUser()
    const params = {
      site_uuid: site_uuid,
      "api-token": user.data.api_token,
      "user-id": user.data.id,
      "api-token": user.data.api_token,
      "user-id": user.data.id,
    };
    const url = workOrderService.appendParamsInUrl(`${API_URL}/v3/category/ppm?`, params);
    const headers = await Util.getCommonAuth()
    return await ApiCommon.getReq(url, headers);
  },




  appUnrigester: async () => {
    const deviceId = await OneSignal.User.pushSubscription.getIdAsync();

    const payload = {
      "userId": deviceId,
      "tenant": 0
    }
    const url = `${API_URL2}/appUnRegistered`;
    const headers = await Util.getCommonAuth()
    return await ApiCommon.postReq(url, payload, headers);
  },


  appRegisterOneSignal: async () => {
    try {
      const userInfo = await AsyncStorage.getItem('userInfo');
      if (!userInfo) throw new Error('User information not found');
      const deviceId = await OneSignal.User.pushSubscription.getIdAsync();
      const payload = {
        app_name: 'ism-staff',
        app_version_code: APP_VERSION_CODE,
        app_device_id: deviceId,
        userId: deviceId,
        app_id: deviceId,
        tenant: 0,
      };

      const url = `${API_URL2}/appRegistered`;
      const headers = await Util.getCommonAuth();
      const params = { app_id: APP_ID_ONE_SIGNAL };

      const response = await ApiCommon.postReq(url, payload, headers, params);
      return response
    } catch (error) {
      console.error('Error registering app with OneSignal:', error);
      throw error;
    }
  },




  getFutureWo: async (fromDate, toDate) => {
    const user = await Common.getLoggedInUser()

    const params = {
      society_id: user.data.societyId,
      from: fromDate,
      to: toDate,
      self_assigned: "true",
      future_wo: "true"
    };

    const url = workOrderService.appendParamsInUrl(`${API_URL}/v3/callender/workorders`, params);
    const headers = await Util.getCommonAuth()
    return await ApiCommon.getReq(url, headers);



  },


  getAllWorkOrders: async (selectedFilter, flag, page_no = 0,from,to) => {
    const user = await Common.getLoggedInUser()
    const params = {
      site_id: user.data.societyId,
      breakdown1: false,
      breakdown2: false,
      breakdown: false,
      page_no: page_no,
      skip: (20 * page_no),
      Status: selectedFilter,
      user_id: user.data.id,
      'api-token': user.data.api_token,
    };
    if (flag !== "All") {
      params.flag_delay = (flag === "Delayed");
    }
    if (from && to) {
      params.from = from,
        params.to = to
    }
console.log(from,to)
    const url = workOrderService.appendParamsInUrl(`${API_URL}/v3/workorder/filter`, params);
    const headers = await Util.getCommonAuth()
    const response = await ApiCommon.getReq(url, headers, params);
    // ⏱️ Add 7-second delay before returning response
    // await new Promise(resolve => setTimeout(resolve, 7000));
    return response;

  },



  getStatusUuids: async () => {
    const user = await Common.getLoggedInUser()
    const params = {
      "site_id": user.data.societyId,
      "user-id": user.data.id,
      "api-token": user.data.api_token,
    };

    const url = workOrderService.appendParamsInUrl(`${API_URL}/v3/status`, params);
    const headers = await Util.getCommonAuth()
    return await ApiCommon.getReq(url, headers, params);
  },



  getAllPms: async ({ asset_uuid }) => {
    const user = await Common.getLoggedInUser()

    const params = {
      site_id: user.data.societyId,
      api_token: user.data.api_token,
      "user-id": user.data.id,
      'site-id': user.data.societyId,
      'api-token': user.data.api_token,
    };

    if (asset_uuid) {
      params.asset_uuid = asset_uuid
    }
    let url;

    if (asset_uuid) {
      url = workOrderService.appendParamsInUrl(`${API_URL}/v3/asset/pm`, params);
    } else {
      url = workOrderService.appendParamsInUrl(`${API_URL}/v3/pm/all`, params);

    }
    const headers = await Util.getCommonAuth()
    return await ApiCommon.getReq(url, headers);
  },



  createWorkOrderFromPpm: async ({ uuid }) => {


    const url = `${API_URL}/v3/action/createwofrompm`;
    const headers = await Util.getCommonAuth()
    const payload = uuid

    return await ApiCommon.postReq(url, payload, headers);
  },




  createWorkOrder: async (workOrderData) => {
    const societyInfo = await AsyncStorage.getItem('societyInfo');
    const site_uuid = JSON.parse(societyInfo);
    const storedStatusesString = await AsyncStorage.getItem('statusUuid');
    const storedStatuses = storedStatusesString ? JSON.parse(storedStatusesString) : [];

    let user = await Common.getLoggedInUser()
    const getStatusUuid = (statusName) => {

      const status = storedStatuses?.find(item => item.Name === statusName);
      return status ? status.uuid : ""; // Return found UUID or empty string if not found
    };
    const data = {
      "Name": workOrderData.name,
      "Type": workOrderData.type,
      "Asset": workOrderData.asset?.Name || "", // If undefined, set it to an empty string
      "Due Date": workOrderData.dueDate,
      "Estimated Time": workOrderData.estimatedTime,
      "Priority": workOrderData.priority,
      "user_id": user.data.id,
      "asset_uuid": workOrderData.asset?.uuid || '',
      "breakdown": workOrderData.woType === "breakdown",
      "Status": "OPEN",
      "status_uuid": getStatusUuid("OPEN"),
      "site_uuid": site_uuid,
      "created_by": user.data.id
    }
    const url = `${API_URL}/v3/${workOrderData.woType}`;
    const headers = await Util.getCommonAuth()
    return await ApiCommon.postReq(url, data, headers);
  },





  getInstructionsForWo: async (params) => {
    const url = workOrderService.appendParamsInUrl(`${API_URL}/v3/insts`, params);
    const headers = await Util.getCommonAuth()
    return await ApiCommon.getReq(url, headers, params);
  },

  getAssetWorkOrder: async (qrValue, selectedFilter, page, flag, from, to) => {
    let user = await Common.getLoggedInUser()
    const params = {
      asset_uuid: qrValue,
      per_page: '10',
      skip: 10 * page,
      page_no: page + 1,
      user_id: user.data.id,
      site_id: user.data.societyId,
      Status: selectedFilter,
      "api-token": user.data.api_token,
      "user-id": user.data.id
    };

    if (flag !== "All") {
      params.flag_delay = flag === "Delayed";
    }

    if (from && to) {
      params.from = from;
      params.to = to;
    }

    console.log(params, "this are params for asset", flag)
    const url = workOrderService.appendParamsInUrl(`${API_URL}/v3/workorder/assigned/asset?`, params);
    const headers = await Util.getCommonAuth()
    const response = await ApiCommon.getReq(url, headers, params);
    return response
  },



  getLocationWorkOrder: async (uuid, status, page, flag, from, to) => {
    let user = await Common.getLoggedInUser()
    const params = {
      location_uuid: uuid,
      per_page: '10',
      page_no: page + 1,
      user_id: user.data.id,
      site_id: user.data.societyId,
      Status: status,
      "api-token": user.data.api_token,
      "user-id": user.data.id,
      "api-token": user.data.api_token,
      "user-id": user.data.id
    };
    if (flag !== "All") {
      params.flag_delay = (flag === "Delayed");
    }
    if (from && to) {
      params.from = from,
        params.t0 = to
    }
    console.log(params, "this are params for lcoation")
    const url = workOrderService.appendParamsInUrl(`${API_URL}/v3/workorder/assigned/location?`, params);
    const headers = await Util.getCommonAuth()
    const response = await ApiCommon.getReq(url, headers, params);
    console.log(response, 'this is response for location work order')
    return response
  },






  getWorkOrderComments: async (WoUuId, selectedButton) => {
    let user = await Common.getLoggedInUser()
    const params = {
      ref_uuid: WoUuId,
      type: "WO",
      order: "desc",
      page_no: 1,
      per_page: 100,
      "api-token": user.data.api_token,
      "user-id": user.data.id,
      "api-token": user.data.api_token,
      "user-id": user.data.id

    };

    if (selectedButton !== "all") {
      params.tag = selectedButton
    }
    const url = workOrderService.appendParamsInUrl(`${API_URL}/v3/comments?`, params);
    const headers = await Util.getCommonAuth()
    const response = await ApiCommon.getReq(url, headers, params);
    return response
  },












  getInstructionsComments: async (params) => {
    const url = workOrderService.appendParamsInUrl(`${API_URL}/v3/comments?`, params);
    const headers = await Util.getCommonAuth()
    const response = await ApiCommon.getReq(url, headers);
    return response
  },









  markAsCompleteWo: async ({ item, remark, type = "COMPLETED", wo_type }) => {
    const url = workOrderService.appendParamsInUrl(`${API_URL}/v3/workorder`);
    const headers = await Util.getCommonAuth()
    let user = await Common.getLoggedInUser()
    const societyInfo = await AsyncStorage.getItem('societyInfo');
    const parsedSocietyInfo = JSON.parse(societyInfo)
    const storedStatusesString = await AsyncStorage.getItem('statusUuid');
    const storedStatuses = storedStatusesString ? JSON.parse(storedStatusesString) : [];

    const getStatusUuid = (statusName) => {
      const status = storedStatuses?.find(item => item.Name === statusName);
      return status ? status.uuid : ""; // Return found UUID or empty string if not found
    };

    // Parse existing _uh
    const existingUh = item._uh ? JSON.parse(item._uh) : [];

    // Create new entry
    const newUhEntry = {
      t: moment().format("YYYY-MM-DD HH:mm:ss"),
      s1: item.Status,    // current status
      s: type,             // new status
      u: user.data.id,
      r: remark,
    };

    // Push the new entry
    existingUh.push(newUhEntry);

    // Build payload
    const payload = {
      ...(type !== "COMPLETED" && { _uh: JSON.stringify(existingUh) }),
      Status: type,
      closed_by: user.data.id,
      completed_at: new Date().toISOString().replace("T", " ").split(".")[0],
      site_uuid: parsedSocietyInfo,
      status_uuid: getStatusUuid(type),
      updated_at: new Date().toISOString().replace("T", " ").split(".")[0],
      updated_by: user.data.id,
      uuid: item.uuid,
      type: wo_type
    };
    if (type == "COMPLETED") {
      payload.instruction_remark = remark
    } else {
      payload.reasone = remark
    }
    await updateWorkOrderInFile(item.uuid, type)
    const resp = await ApiCommon.putReq(url, payload, headers);
    console.log(resp,'this is res for complete')
    return resp
  },



  updateDelayResone: async (uuid, delayReason) => {
    const societyInfo = await AsyncStorage.getItem('societyInfo');
    let user = await Common.getLoggedInUser()
    const site_uuid = JSON.parse(societyInfo)

    const url = workOrderService.appendParamsInUrl(`${API_URL}/v3/workorder`);
    const headers = await Util.getCommonAuth()

    const payload = {
      flag_delay_reason: delayReason,
      site_uuid: site_uuid,
      updated_by: user.data.id,
      uuid: uuid
    };

    return await ApiCommon.putReq(url, payload, headers);
  },







  getWoInfo: async (WoUuId) => {
    let user = await Common.getLoggedInUser()

    const params = {
      uuid: WoUuId,
      site_id: user.data.societyId,
      "api-token": user.data.api_token,
      "user-id": user.data.id,
      "api-token": user.data.api_token,
      "user-id": user.data.id
    };


    const url = workOrderService.appendParamsInUrl(`${API_URL}/v4/workorder`, params);
    const headers = await Util.getCommonAuth()
    return await ApiCommon.getReq(url, headers, params);
  },


  getAsets: async (text) => {
    let user = await Common.getLoggedInUser()
    const params = {
      site_id: user.data.societyId, // Using site_id directly
      str: text, // Empty string to fetch all assets
    };

    const url = workOrderService.appendParamsInUrl(`${API_URL}/v3/asset/search?`, params);
    const headers = await Util.getCommonAuth()
    const response = await ApiCommon.getReq(url, headers);
    return response
  },


  addComments: async (payload) => {


    const url = `${API_URL}/v3/comment`;
    const headers = await Util.getCommonAuth()

    return await ApiCommon.postReq(url, payload, headers);
  },


  getQrAssets: async () => {
    const user = await Common.getLoggedInUser()
    const params = {
      "api-token": user.data.apiToken,
      "user-id": user.data.id,
      "site_id": user.data.societyId
    };

    const url = workOrderService.appendParamsInUrl(`${API_URL}/v3/asset/all/display?`, params);
    const headers = await Util.getCommonAuth()

    return await ApiCommon.getReq(url, headers, params);
  },







  updateInstruction: async (payload, formData, id, isRemark) => {
    const url = `${API_URL}/v3/inst?id=${payload.id}`;
    const headers = await Util.getCommonAuth()
    const response = await ApiCommon.putReq(url, payload, headers, formData);
    if (response.fromCache && !isRemark) {
      await updateInstructionInFile(payload.WoUuId, payload.id, payload.result, true)
    } else if (!isRemark) {
      await updateInstructionInFile(payload.WoUuId, payload.id, payload.result, false)
    }
    return response
  },

  createPms: async (payload) => {
    const url = `${API_URL}/v3/action/createwofrompm`;
    const headers = await Util.getCommonAuth()
    const response = await ApiCommon.postReq(url, payload, headers);
    return response
  },


  addPdfToServer: async (data) => {
    let user = await Common.getLoggedInUser()
    const formData = new FormData();
    formData.append('name', data.fileName); // File name
    formData.append('type', data.mimeType); // MIME type (e.g., image/jpeg)
    formData.append('file', {
      uri: data.uri,
      name: data.fileName || data.name, // File name or fallback
      type: data.mimeType, // MIME type (e.g., image/jpeg)
    });


    // Append user-id and api-token to the form data
    formData.append('user-id', user.data.id);
    formData.append('api-token', user.data.api_token);
    const url = `${API_URL3}/v1/society/${user.data.societyId}/publicupload`;
    const headers = await Util.getCommonAuth()

    const response = await ApiCommon.postReq(url, null, headers, formData);
    // if(response.url){
    //   const payload = {
    //     id:date.uuid,
    //     result: response.url, 
    //     remark:""
    //   }

    //   const response = await workOrderService.updateInstruction(payload)
    //   console.log(response.data,'this is response for update instruction after getting url')
    // }
    return response
  },


  compressAndConvertToBase64: async (uri) => {
    try {
      const manipulatedImage = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 800 } }],
        { compress: 0.5, format: ImageManipulator.SaveFormat.JPEG }
      );

      const base64 = await FileSystem.readAsStringAsync(manipulatedImage.uri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      return `data:image/jpeg;base64,${base64}`;
    } catch (error) {
      console.error('Error compressing or converting image:', error);
      Alert.alert('Error', 'Failed to process the image. Please try again.');
      return null;
    }
  },


  addPdfToServerInstruction: async (uri, payload, isConnected) => {
    try {
      let user = await Common.getLoggedInUser();
      const extension = uri.split('.').pop().toLowerCase();
      const isImage = ['jpg', 'jpeg', 'png', 'heic', 'webp'].includes(extension);
      const isPdf = extension === 'pdf';
      const isExcel = ['xlsx', 'xls'].includes(extension);

      // File setup
      const fileName = `${Date.now()}.${extension}`;
      const mimeType = isImage
        ? `image/jpeg`
        : isPdf
          ? `application/pdf`
          : isExcel
            ? `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`
            : '';

      const formData = new FormData();
      let base64Data = null;

      if (isImage) {
        // Compress & convert image to base64
        base64Data = await workOrderService.compressAndConvertToBase64(uri);
        formData.append('file', base64Data);
      } else if (isPdf) {
        // Convert PDF to base64
        base64Data = await FileSystem.readAsStringAsync(uri, {
          encoding: FileSystem.EncodingType.Base64,
        });
        formData.append('file', base64Data);
      } else if (isExcel) {
        // Send Excel as file blob, not base64
        formData.append('file', {
          uri,
          type: mimeType,
          name: fileName,
        });
      } else {
        console.log('Unsupported file type:', extension);
        return null;
      }

      // Common fields
      formData.append('name', fileName);
      formData.append('type', 'instruction');
      formData.append('user-id', user.data.id);
      formData.append('api-token', user.data.api_token);

      const url = `${API_URL3}/v1/society/${user.data.societyId}/publicupload`;
      const headers = await Util.getCommonAuth();

      let response;
      if (isConnected) {
        response = await ApiCommon.postReq(url, payload, headers, formData);
      } else {
        // Offline: send only URI
        response = await ApiCommon.postReq(url, payload, headers, uri);
      }


      // Update offline storage
      await updateInstructionInFile(payload.WoUuId, payload.id, payload.result, true);

      if (isConnected) {
        payload.result = response?.data?.url || '';
        const responseUpdate = await workOrderService.updateInstruction(payload);
        return responseUpdate;
      } else {
        return response;
      }
    } catch (err) {
      console.error('Error uploading file:', err);
      throw err;
    }
  },






  getInstructionsDetails: async (params) => {
    const url = workOrderService.appendParamsInUrl(`${API_URL}/v4/workorder?`, params);
    const headers = await Util.getCommonAuth()
    return await ApiCommon.getReq(url, headers);
  },


  getOfflineCache: async () => {
    const url = workOrderService.appendParamsInUrl(`${API_URL}/v5/my/app/cache`);
    const headers = await Util.getCommonAuth()
    return await ApiCommon.getReq(url, headers);
  },




  appendParamsInUrl: (url, params) => {
    if (params && typeof params === "object") {
      const queryParams = Object.keys(params)
        .filter((key) => params[key] !== null && params[key] !== undefined)
        .map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
        .join('&');

      if (queryParams) {
        url += url.includes('?') ? '&' : '?';
        url += queryParams;
      }
    }
    console.log(url, 'this is final url')
    return url;
  }
};
