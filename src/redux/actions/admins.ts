import { createAsyncThunk } from "@reduxjs/toolkit";
import {
  deleteAdmin as deleteAdminApi,
  createAdmin as createAdminApi,
  listAdmins as listAdminsApi,
  type AdminsQuery,
  type CreateAdminBody,
} from "../../api/iam";
import type { AdminUserDto, PaginatedDto } from "../../api/types";
import { toRejectValue, type RejectValue } from "../types";

export const listAdmins = createAsyncThunk<
  PaginatedDto<AdminUserDto>,
  AdminsQuery,
  { rejectValue: RejectValue }
>("admins/list", async (query, { signal, rejectWithValue }) => {
  try {
    return await listAdminsApi(query, signal);
  } catch (error) {
    return rejectWithValue(toRejectValue(error));
  }
});

export const createAdmin = createAsyncThunk<
  AdminUserDto,
  CreateAdminBody,
  { rejectValue: RejectValue }
>("admins/create", async (body, { rejectWithValue }) => {
  try {
    return await createAdminApi(body);
  } catch (error) {
    return rejectWithValue(toRejectValue(error));
  }
});

export const deleteAdmin = createAsyncThunk<
  void,
  number,
  { rejectValue: RejectValue }
>("admins/delete", async (id, { rejectWithValue }) => {
  try {
    await deleteAdminApi(id);
  } catch (error) {
    return rejectWithValue(toRejectValue(error));
  }
});
