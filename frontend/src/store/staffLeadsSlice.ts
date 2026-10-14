import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { api } from '@/shared/api/api';
import type { RootState } from '@/store';

export interface StaffMobileLead {
  id: string;
  firstName: string;
  lastName: string;
  mobile: string;
  secondaryMobile?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  sourceName?: string;
  status: string;
  followUpDate?: string | null;
  followUpNote?: string | null;
  updatedAt?: string;
  lastAssignedByName?: string | null;
  lastAssignedByWorkLocation?: string | null;
  lastAssignedAt?: string | null;
}

interface StaffLeadsState {
  items: StaffMobileLead[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  lastFetchedAt: number | null;
}

const initialState: StaffLeadsState = {
  items: [],
  status: 'idle',
  error: null,
  lastFetchedAt: null,
};

export const fetchStaffMyLeads = createAsyncThunk<
  StaffMobileLead[],
  { force?: boolean } | undefined,
  { state: RootState; rejectValue: string }
>(
  'staffLeads/fetchMyLeads',
  async (_arg, { rejectWithValue }) => {
    try {
      const response = await api.get<{ leads: StaffMobileLead[] }>('/leads/staff/my-leads');
      return response.data.leads || [];
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to load leads');
    }
  },
  {
    condition: (arg, { getState }) => {
      const state = getState();
      const { status, items } = state.staffLeads;
      const force = Boolean(arg?.force);

      if (force) return true;
      if (status === 'loading') return false;
      if (status === 'succeeded' && items.length > 0) return false;

      return true;
    },
  },
);

const staffLeadsSlice = createSlice({
  name: 'staffLeads',
  initialState,
  reducers: {
    clearStaffLeads: (state) => {
      state.items = [];
      state.status = 'idle';
      state.error = null;
      state.lastFetchedAt = null;
    },
    patchStaffLeadLocal: (state, action: PayloadAction<{ id: string } & Partial<StaffMobileLead>>) => {
      const idx = state.items.findIndex((l) => l.id === action.payload.id);
      if (idx === -1) return;
      state.items[idx] = { ...state.items[idx], ...action.payload };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStaffMyLeads.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchStaffMyLeads.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
        state.lastFetchedAt = Date.now();
      })
      .addCase(fetchStaffMyLeads.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as string) || 'Failed to load leads';
      });
  },
});

export const { clearStaffLeads, patchStaffLeadLocal } = staffLeadsSlice.actions;

export const selectStaffLeads = (state: RootState) => state.staffLeads.items;
export const selectStaffLeadsStatus = (state: RootState) => state.staffLeads.status;
export const selectStaffLeadsLastFetchedAt = (state: RootState) => state.staffLeads.lastFetchedAt;

export default staffLeadsSlice.reducer;
