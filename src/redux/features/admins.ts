import { createSlice } from "@reduxjs/toolkit";
import type { AdminUserDto, PaginationMetaDto } from "../../api/types";
import {
  deleteAdmin,
  createAdmin,
  listAdmins,
} from "../actions/admins";

interface AdminsState {
  admins: AdminUserDto[];
  meta: PaginationMetaDto | null;
  listError: string | null;
  listLoading: boolean;
  createLoading: boolean;
  deleteLoading: boolean;
}

const initialState: AdminsState = {
  admins: [],
  meta: null,
  listError: null,
  listLoading: false,
  createLoading: false,
  deleteLoading: false,
};

export const adminsSlice = createSlice({
  name: "Admins",
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(listAdmins.pending, (state) => {
        state.listLoading = true;
        state.listError = null;
      })
      .addCase(listAdmins.fulfilled, (state, { payload }) => {
        state.admins = payload.data;
        state.meta = payload.meta;
        state.listLoading = false;
      })
      .addCase(listAdmins.rejected, (state, { payload, meta }) => {
        if (meta.aborted) return;
        state.listError = payload?.message ?? null;
        state.listLoading = false;
      });

    builder
      .addCase(createAdmin.pending, (state) => {
        state.createLoading = true;
      })
      .addCase(createAdmin.fulfilled, (state) => {
        state.createLoading = false;
      })
      .addCase(createAdmin.rejected, (state) => {
        state.createLoading = false;
      });

    builder
      .addCase(deleteAdmin.pending, (state) => {
        state.deleteLoading = true;
      })
      .addCase(deleteAdmin.fulfilled, (state) => {
        state.deleteLoading = false;
      })
      .addCase(deleteAdmin.rejected, (state) => {
        state.deleteLoading = false;
      });
  },
});

export default adminsSlice.reducer;
