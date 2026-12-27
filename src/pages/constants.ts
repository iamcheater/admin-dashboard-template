export const ADMINS_PAGE_SIZE = 20;

export const ADMIN_DIALOG = {
  INVITE: "invite",
  DELETE: "delete",
} as const;

export type AdminDialog = (typeof ADMIN_DIALOG)[keyof typeof ADMIN_DIALOG];

export const ADMINS_COLUMN_WIDTH = {
  NAME: "25%",
  EMAIL: "30%",
  ROLE: "15%",
  CREATED: "20%",
} as const;

export const ACCOUNT_DIALOG = {
  NAME: "name",
  PASSWORD: "password",
  LOGOUT: "logout",
} as const;

export type AccountDialog = (typeof ACCOUNT_DIALOG)[keyof typeof ACCOUNT_DIALOG];

export const ACCOUNT_FACT_SKELETON_COUNT = 4;

export const EXAMPLE_CONTENT_PAGE_SIZE = 20;

export const EXAMPLE_CONTENT_DIALOG = {
  FORM: "form",
  DELETE: "delete",
} as const;

export type ExampleContentDialog =
  (typeof EXAMPLE_CONTENT_DIALOG)[keyof typeof EXAMPLE_CONTENT_DIALOG];

export const EXAMPLE_CONTENT_COLUMN_WIDTH = {
  TITLE: "35%",
  POSITION: "13%",
  STATUS: "17%",
  UPDATED: "23%",
} as const;

export const CONTACT_REQUESTS_PAGE_SIZE = 20;

export const CONTACT_REQUESTS_COLUMN_WIDTH = {
  NAME: "20%",
  PHONE: "18%",
  MESSAGE: "32%",
  CREATED: "20%",
} as const;
