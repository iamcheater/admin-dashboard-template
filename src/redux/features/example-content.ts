import { createSlice } from "@reduxjs/toolkit";
import type { ExampleContentDto, PaginationMetaDto } from "../../api/types";
import {
  createExampleContent,
  deleteExampleContent,
  listExampleContent,
  updateExampleContent,
} from "../actions/example-content";

interface ExampleContentState {
  items: ExampleContentDto[];
  meta: PaginationMetaDto | null;
  listError: string | null;
  listLoading: boolean;
  createLoading: boolean;
  updateLoading: boolean;
  deleteLoading: boolean;
}

const initialState: ExampleContentState = {
  items: [],
  meta: null,
  listError: null,
  listLoading: false,
  createLoading: false,
  updateLoading: false,
  deleteLoading: false,
};

export const exampleContentSlice = createSlice({
  name: "ExampleContent",
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(listExampleContent.pending, (state) => {
        state.listLoading = true;
        state.listError = null;
      })
      .addCase(listExampleContent.fulfilled, (state, { payload }) => {
        state.items = payload.data;
        state.meta = payload.meta;
        state.listLoading = false;
      })
      .addCase(listExampleContent.rejected, (state, { payload, meta }) => {
        if (meta.aborted) return;
        state.listError = payload?.message ?? null;
        state.listLoading = false;
      });

    builder
      .addCase(createExampleContent.pending, (state) => {
        state.createLoading = true;
      })
      .addCase(createExampleContent.fulfilled, (state) => {
        state.createLoading = false;
      })
      .addCase(createExampleContent.rejected, (state) => {
        state.createLoading = false;
      });

    builder
      .addCase(updateExampleContent.pending, (state) => {
        state.updateLoading = true;
      })
      .addCase(updateExampleContent.fulfilled, (state) => {
        state.updateLoading = false;
      })
      .addCase(updateExampleContent.rejected, (state) => {
        state.updateLoading = false;
      });

    builder
      .addCase(deleteExampleContent.pending, (state) => {
        state.deleteLoading = true;
      })
      .addCase(deleteExampleContent.fulfilled, (state) => {
        state.deleteLoading = false;
      })
      .addCase(deleteExampleContent.rejected, (state) => {
        state.deleteLoading = false;
      });
  },
});

export default exampleContentSlice.reducer;
