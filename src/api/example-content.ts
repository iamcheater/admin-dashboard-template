import { request, toQueryString } from "./client";
import type {
  ExampleContentDto,
  PageQuery,
  PaginatedDto,
  TranslatedTextPatch,
} from "./types";

export interface ExampleContentQuery extends PageQuery {
  search?: string;
}

export interface ExampleContentBody {
  title?: TranslatedTextPatch;
  description?: TranslatedTextPatch;
  imageKey?: string | null;
  position?: number;
  isActive?: boolean;
}

export const listExampleContent = (
  query: ExampleContentQuery,
  signal?: AbortSignal,
) =>
  request<PaginatedDto<ExampleContentDto>>(
    `/example-content${toQueryString({ ...query })}`,
    { signal },
  );

export const createExampleContent = (body: ExampleContentBody) =>
  request<ExampleContentDto>("/example-content", { method: "POST", body });

export const updateExampleContent = (id: number, body: ExampleContentBody) =>
  request<ExampleContentDto>(`/example-content/${id}`, {
    method: "PATCH",
    body,
  });

export const deleteExampleContent = (id: number) =>
  request<void>(`/example-content/${id}`, { method: "DELETE" });
