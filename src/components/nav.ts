import type { TokenClaims } from "../auth/session";
import { isSuperAdmin } from "../auth/session";
import { text } from "../i18n";
import { PATHNAMES } from "../lib/constants";
import { AdminsIcon, DashboardIcon, ImageIcon, UserIcon } from "./icons";

export interface NavItem {
  to: string;
  label: string;
  Icon: (props: { className?: string }) => React.ReactElement;
  superAdminOnly?: boolean;
}

export const canAccessNavItem = (
  claims: TokenClaims | null,
  item: NavItem,
): boolean => {
  if (!claims) return false;
  return !item.superAdminOnly || isSuperAdmin(claims);
};

export interface NavSection {
  heading: string;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    heading: text.nav.sections.overview,
    items: [
      {
        to: PATHNAMES.DASHBOARD,
        label: text.nav.items.dashboard,
        Icon: DashboardIcon,
      },
    ],
  },
  {
    heading: text.nav.sections.content,
    items: [
      {
        to: PATHNAMES.EXAMPLE_CONTENT,
        label: text.nav.items.exampleContent,
        Icon: ImageIcon,
      },
    ],
  },
  {
    heading: text.nav.sections.requests,
    items: [
      {
        to: PATHNAMES.CONTACT_REQUESTS,
        label: text.nav.items.contactRequests,
        Icon: UserIcon,
      },
    ],
  },
  {
    heading: text.nav.sections.administration,
    items: [
      {
        to: PATHNAMES.ADMINS,
        label: text.nav.items.admins,
        Icon: AdminsIcon,
        superAdminOnly: true,
      },
    ],
  },
];
