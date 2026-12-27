import { text } from "../i18n";
import type { SortOrder } from "../lib/constants";

export const ADMIN_ROLE = {
  ADMIN: "admin",
  SUPER_ADMIN: "super_admin",
} as const;

export type AdminRole = (typeof ADMIN_ROLE)[keyof typeof ADMIN_ROLE];

export const ADMIN_ROLE_LABELS: Record<AdminRole, string> =
  text.domain.adminRoles;

export const SUBMISSION_LANGUAGES = ["hy", "en", "ru"] as const;

export type SubmissionLanguage = (typeof SUBMISSION_LANGUAGES)[number];

export interface AdminUserDto {
  id: number;
  email: string;
  name: string | null;
  role: AdminRole;
  createdAt: string;
  updatedAt: string;
}

export interface LoginResponseDto {
  accessToken: string;
}

export interface PageQuery {
  page?: number;
  take?: number;
  order?: SortOrder;
}

export interface PaginationMetaDto {
  page: number;
  take: number;
  itemCount: number;
  pageCount: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface PaginatedDto<T> {
  data: T[];
  meta: PaginationMetaDto;
}

export type ContentLanguage = string;

export type TranslatedText = Partial<Record<ContentLanguage, string>>;

export type TranslatedTextPatch = Partial<Record<ContentLanguage, string>>;

export interface PresignedUploadDto {
  key: string;
  uploadUrl: string;
  expiresAt: string;
}

export interface UploadedMedia {
  key: string;
}

export interface ExampleContentDto {
  id: number;
  title: TranslatedText;
  description: TranslatedText | null;
  imageKey: string | null;
  imageUrl: string | null;
  position: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ContactRequestDto {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  message: string;
  language: SubmissionLanguage;
  sourcePage: string;
  pageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}
