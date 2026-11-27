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
 * Navigation, defined once and consumed by both the desktop sidebar and the
 * mobile drawer, so the two cannot drift.
 *
 * All platform buttons are unified together in the sidebar without disjointed
 * separation, so every destination is immediately reachable in one click.
 */
export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Matches nested routes too, e.g. /workflows/abc under /workflows. */
  matchNested?: boolean;
}

export interface NavSection {
  /** Omitted for the group, so all buttons are unified together without separation. */
  label?: string;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    items: [
      { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
      { label: "Creator Directory", href: "/creators", icon: Users },
      { label: "Campaign Opportunities", href: "/opportunities", icon: Briefcase },
      { label: "Creator Onboarding", href: "/onboarding", icon: UserCheck },
      { label: "For Brands", href: "/for-brands", icon: Compass },
      { label: "Brand Enquiry", href: "/brand/enquire", icon: MessageSquare },
      { label: "Waiting Room", href: "/waiting-room", icon: Hourglass },
      { label: "Workflows", href: "/workflows", icon: Workflow, matchNested: true },
      { label: "Instagram Account", href: "/instagram", icon: Instagram },
      { label: "Activity Log", href: "/activity", icon: Activity },
      { label: "Admin Console", href: "/admin", icon: ShieldCheck },
      { label: "Settings", href: "/settings", icon: Settings, matchNested: true },
      { label: "Public Website", href: "/", icon: Globe },
    ],
  },
];

export function isActive(pathname: string, item: NavItem): boolean {
  if (item.matchNested) {
    // Guard the boundary so /workflows-archive does not light up /workflows.
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }
  return pathname === item.href;
}
