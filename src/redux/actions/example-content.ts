import { createAsyncThunk } from "@reduxjs/toolkit";
import {
  createExampleContent as createExampleContentApi,
  deleteExampleContent as deleteExampleContentApi,
  listExampleContent as listExampleContentApi,
  updateExampleContent as updateExampleContentApi,
  type ExampleContentBody,
  type ExampleContentQuery,
} from "../../api/example-content";
import type { ExampleContentDto, PaginatedDto } from "../../api/types";
import { toRejectValue, type RejectValue } from "../types";

export const listExampleContent = createAsyncThunk<
  PaginatedDto<ExampleContentDto>,
  ExampleContentQuery,
  { rejectValue: RejectValue }
>("exampleContent/list", async (query, { signal, rejectWithValue }) => {
  try {
    return await listExampleContentApi(query, signal);
  } catch (error) {
    return rejectWithValue(toRejectValue(error));
  }
});

export const createExampleContent = createAsyncThunk<
  ExampleContentDto,
  ExampleContentBody,
  { rejectValue: RejectValue }
>("exampleContent/create", async (body, { rejectWithValue }) => {
  try {
    return await createExampleContentApi(body);
  } catch (error) {
    return rejectWithValue(toRejectValue(error));
  }
});

export const updateExampleContent = createAsyncThunk<
  ExampleContentDto,
  { id: number; body: ExampleContentBody },
  { rejectValue: RejectValue }
>("exampleContent/update", async ({ id, body }, { rejectWithValue }) => {
  try {
    return await updateExampleContentApi(id, body);
  } catch (error) {
    return rejectWithValue(toRejectValue(error));
  }
});

export const deleteExampleContent = createAsyncThunk<
  void,
  number,
  { rejectValue: RejectValue }
>("exampleContent/delete", async (id, { rejectWithValue }) => {
  try {
    await deleteExampleContentApi(id);
  } catch (error) {
    return rejectWithValue(toRejectValue(error));
  }
});
