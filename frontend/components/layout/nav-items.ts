import {
  Activity,
  Briefcase,
  Compass,
  FileText,
  Globe,
  Hourglass,
  Instagram,
  LayoutDashboard,
  MessageSquare,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react";

/**
 * Navigation items, split by role so creators and admins see only what is
 * relevant to them. Both shells consume their respective export so they can
 * never drift out of sync.
 */
export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Matches nested routes too, e.g. /workflows/abc under /workflows. */
  matchNested?: boolean;
}

export interface NavSection {
  label?: string;
  items: NavItem[];
}

/** Shown in the creator AppShell sidebar. */
export const CREATOR_NAV_SECTIONS: NavSection[] = [
  {
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "My Application", href: "/account/application", icon: FileText },
      { label: "Opportunities", href: "/opportunities", icon: Briefcase },
      { label: "Onboarding", href: "/onboarding", icon: UserCheck },
      { label: "Instagram Account", href: "/instagram", icon: Instagram },
      { label: "Workflows", href: "/workflows", icon: Workflow, matchNested: true },
      { label: "Activity Log", href: "/activity", icon: Activity },
      { label: "Settings", href: "/settings", icon: Settings, matchNested: true },
      { label: "Public Website", href: "/", icon: Globe },
    ],
  },
];

/** Shown in the brand AppShell sidebar. */
export const BRAND_NAV_SECTIONS: NavSection[] = [
  {
    items: [
      { label: "Brand Portal", href: "/brand", icon: Compass },
      { label: "Settings", href: "/settings", icon: Settings, matchNested: true },
      { label: "Public Website", href: "/", icon: Globe },
    ],
  },
];

/** Shown in the admin AdminShell sidebar. */
export const ADMIN_NAV_SECTIONS: NavSection[] = [
  {
    items: [
      { label: "Overview", href: "/admin", icon: LayoutDashboard },
      { label: "Applications", href: "/admin/applications", icon: FileText },
      { label: "Brand Enquiries", href: "/admin/enquiries", icon: MessageSquare },
      { label: "Creator Directory", href: "/admin/creators", icon: Users },
      { label: "Queue Control", href: "/admin/queue", icon: Hourglass },
      { label: "Settings", href: "/admin/settings", icon: Settings, matchNested: true },
      { label: "Audit Logs", href: "/admin/audit", icon: Activity },
    ],
  },
];

/** @deprecated Use CREATOR_NAV_SECTIONS or ADMIN_NAV_SECTIONS instead. */
export const NAV_SECTIONS = CREATOR_NAV_SECTIONS;

export function isActive(pathname: string, item: NavItem): boolean {
  if (item.matchNested) {
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }
  return pathname === item.href;
}
