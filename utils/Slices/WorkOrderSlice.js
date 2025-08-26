import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { workOrderService } from '../../services/apis/workorderApis';

// Async thunk to fetch work orders
export const fetchWorkOrders = createAsyncThunk(
  'workOrders/fetchWorkOrders',
  async (_, { rejectWithValue }) => {
    try {
      const response = await workOrderService.getAllWorkOrders('OPEN', false);
      return response;
    } catch (error) {
      console.error('Error fetching work orders:', error.message);
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  data: [],
  status: 'idle',
  error: null,
};

const workOrdersSlice = createSlice({
  name: 'workOrders',
  initialState,
reducers: {
  clearWorkOrders: () => {
    console.log('🔄 Clearing workOrders slice...');
    return initialState;
  },
  removeWorkOrder: (state, action) => {
    const idToRemove = action.payload;
    state.data = state.data.data.filter((item) => item.wo["Sequence No"] !== idToRemove);
  },
},

  extraReducers: (builder) => {
    builder
      .addCase(fetchWorkOrders.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchWorkOrders.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.data = action.payload;
      })
      .addCase(fetchWorkOrders.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Failed to fetch work orders.';
      });
  },
});

// ✅ Export the action to use it on logout
export const { clearWorkOrders,removeWorkOrder } = workOrdersSlice.actions;

// Selectors
export const selectWorkOrders = (state) => state.workOrders.data;
export const selectWorkOrdersStatus = (state) => state.workOrders.status;
export const selectWorkOrdersError = (state) => state.workOrders.error;

export default workOrdersSlice.reducer;
