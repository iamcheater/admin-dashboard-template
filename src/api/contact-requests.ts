import { request, toQueryString } from "./client";
import type { ContactRequestDto, PageQuery, PaginatedDto } from "./types";

export interface ContactRequestsQuery extends PageQuery {
  search?: string;
  language?: string;
  createdFrom?: string;
  createdTo?: string;
}

export const listContactRequests = (
  query: ContactRequestsQuery,
  signal?: AbortSignal,
) =>
  request<PaginatedDto<ContactRequestDto>>(
    `/contact-requests${toQueryString({ ...query })}`,
    { signal },
  );

export const deleteContactRequest = (id: number) =>
  request<void>(`/contact-requests/${id}`, { method: "DELETE" });
