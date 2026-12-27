import { createSlice } from "@reduxjs/toolkit";
import type { ContactRequestDto, PaginationMetaDto } from "../../api/types";
import {
  deleteContactRequest,
  listContactRequests,
} from "../actions/contact-requests";

interface ContactRequestsState {
  items: ContactRequestDto[];
  meta: PaginationMetaDto | null;
  listError: string | null;
  listLoading: boolean;
  deleteLoading: boolean;
}

const initialState: ContactRequestsState = {
  items: [],
  meta: null,
  listError: null,
  listLoading: false,
  deleteLoading: false,
};

export const contactRequestsSlice = createSlice({
  name: "ContactRequests",
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(listContactRequests.pending, (state) => {
        state.listLoading = true;
        state.listError = null;
      })
      .addCase(listContactRequests.fulfilled, (state, { payload }) => {
        state.items = payload.data;
        state.meta = payload.meta;
        state.listLoading = false;
      })
      .addCase(listContactRequests.rejected, (state, { payload, meta }) => {
        if (meta.aborted) return;
        state.listError = payload?.message ?? null;
        state.listLoading = false;
      });

    builder
      .addCase(deleteContactRequest.pending, (state) => {
        state.deleteLoading = true;
      })
      .addCase(deleteContactRequest.fulfilled, (state) => {
        state.deleteLoading = false;
      })
      .addCase(deleteContactRequest.rejected, (state) => {
        state.deleteLoading = false;
      });
  },
});

export default contactRequestsSlice.reducer;
