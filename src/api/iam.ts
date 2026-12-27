import { request, toQueryString } from "./client";
import type {
  AdminUserDto,
  LoginResponseDto,
  PageQuery,
  PaginatedDto,
} from "./types";

export const login = (email: string, password: string) =>
  request<LoginResponseDto>("/admin/login", {
    method: "POST",
    body: { email, password },
    anonymous: true,
  });

export const requestPasswordReset = (email: string) =>
  request<void>("/admin/forgot-password", {
    method: "POST",
    body: { email },
    anonymous: true,
  });

export const resetPassword = (token: string, password: string) =>
  request<void>("/admin/reset-password", {
    method: "POST",
    body: { token, password },
    anonymous: true,
  });

export const checkResetToken = (token: string, signal?: AbortSignal) =>
  request<void>(`/admin/reset-password/check${toQueryString({ token })}`, {
    anonymous: true,
    signal,
  });

export const changePassword = (currentPassword: string, newPassword: string) =>
  request<void>("/admin/me/password", {
    method: "PATCH",
    body: { currentPassword, newPassword },
  });

export const getMe = (signal?: AbortSignal) =>
  request<AdminUserDto>("/admin/me", { signal });

export const updateAccount = (name: string) =>
  request<AdminUserDto>("/admin/me", { method: "PATCH", body: { name } });

export interface AdminsQuery extends PageQuery {
  search?: string;
}

export interface CreateAdminBody {
  email: string;
  password: string;
  name?: string;
}

export const listAdmins = (query: AdminsQuery, signal?: AbortSignal) =>
  request<PaginatedDto<AdminUserDto>>(`/admin${toQueryString({ ...query })}`, {
    signal,
  });

export const createAdmin = (body: CreateAdminBody) =>
  request<AdminUserDto>("/admin", { method: "POST", body });

export const deleteAdmin = (id: number) =>
  request<void>(`/admin/${id}`, { method: "DELETE" });
