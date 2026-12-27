import { createAsyncThunk } from "@reduxjs/toolkit";
import {
  deleteContactRequest as deleteContactRequestApi,
  listContactRequests as listContactRequestsApi,
  type ContactRequestsQuery,
} from "../../api/contact-requests";
import type { ContactRequestDto, PaginatedDto } from "../../api/types";
import { toRejectValue, type RejectValue } from "../types";

export const listContactRequests = createAsyncThunk<
  PaginatedDto<ContactRequestDto>,
  ContactRequestsQuery,
  { rejectValue: RejectValue }
>("contactRequests/list", async (query, { signal, rejectWithValue }) => {
  try {
    return await listContactRequestsApi(query, signal);
  } catch (error) {
    return rejectWithValue(toRejectValue(error));
  }
});

export const deleteContactRequest = createAsyncThunk<
  void,
  number,
  { rejectValue: RejectValue }
>("contactRequests/delete", async (id, { rejectWithValue }) => {
  try {
    await deleteContactRequestApi(id);
  } catch (error) {
    return rejectWithValue(toRejectValue(error));
  }
});
