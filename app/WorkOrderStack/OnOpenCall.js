import { complaintService } from "../../services/apis/complaintApis";
import { workOrderService } from "../../services/apis/workorderApis";

export const OnOpenCall  = {

    getWokroder:async()=>{

    const  response = await workOrderService.getAllWorkOrders("OPEN",false,0);
        
    return response.data
    },

    getComplaints:async()=>{

      const response = await complaintService.getAllComplaints();
        
      return response.data
    }
}

