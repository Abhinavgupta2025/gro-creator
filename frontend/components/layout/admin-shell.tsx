"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as RadixDialog from "@radix-ui/react-dialog";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { LogOut, Menu, ShieldCheck, X, Activity, ExternalLink } from "lucide-react";
import { ADMIN_NAV_SECTIONS, isActive, type NavItem } from "./nav-items";
import { useLogout, useSession } from "@/features/auth/use-session";
import { cn } from "@/lib/utils";

/**
 * High-tech, dark command center shell for Grovyn Admins.
 * Fixed sidebar on desktop, full-canvas dark container `#0d0f14`.
 */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const closeDrawer = React.useCallback(() => setMobileOpen(false), []);
  const pathname = usePathname();

  // Determine current page title from active path
  const currentTitle = React.useMemo(() => {
    for (const section of ADMIN_NAV_SECTIONS) {
      for (const item of section.items) {
        if (isActive(pathname, item)) return item.label;
      }
    }
    return "Admin Console";
  }, [pathname]);

  return (
    <div className="min-h-dvh bg-[#0d0f14] text-slate-100 selection:bg-indigo-500 selection:text-white">
      {/* Desktop rail — dark command palette */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[16rem] flex-col border-r border-slate-800/80 bg-[#12141c] lg:flex">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      <RadixDialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
        <RadixDialog.Portal>
          <RadixDialog.Overlay className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs lg:hidden data-[state=open]:animate-in data-[state=open]:fade-in-0" />
          <RadixDialog.Content
            className={cn(
              "fixed inset-y-0 left-0 z-50 flex w-[16rem] flex-col border-r border-slate-800 bg-[#12141c] lg:hidden",
              "data-[state=open]:animate-in data-[state=open]:slide-in-from-left"
            )}
            aria-label="Admin Navigation"
          >
            <RadixDialog.Title className="sr-only">Admin Navigation</RadixDialog.Title>
            <SidebarContent onNavigate={closeDrawer} />
            <RadixDialog.Close asChild>
              <button
                type="button"
                aria-label="Close navigation"
                className="absolute right-3 top-3 rounded-md p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-indigo-500"
              >
                <X className="size-4" />
              </button>
            </RadixDialog.Close>
          </RadixDialog.Content>
        </RadixDialog.Portal>
      </RadixDialog.Root>

      {/* Main Content Area */}
      <div className="flex flex-col lg:pl-[16rem]">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between border-b border-slate-800/80 bg-[#12141c]/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            >
              <Menu className="size-5" />
            </button>
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <span className="text-slate-500">Admin</span>
              <span className="text-slate-600">/</span>
              <span className="text-indigo-400">{currentTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
              <span className="size-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>System Live</span>
            </div>
            <Link
              href="/"
              target="_blank"
              className="hidden md:flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
            >
              <ExternalLink className="size-3.5 text-slate-400" />
              <span>Public Site</span>
            </Link>
          </div>
        </header>

        {/* Page canvas */}
        <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <>
      {/* Branding */}
      <div className="flex flex-col gap-1 border-b border-slate-800/80 px-5 py-5">
        <Link href="/admin" onClick={onNavigate} className="flex items-center gap-3 group">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
            <ShieldCheck className="size-5 text-white" aria-hidden="true" />
          </div>
          <div>
            <div className="text-sm font-black tracking-wider text-white">GROVYN</div>
            <div className="text-[10px] font-medium uppercase tracking-widest text-indigo-400">Ops Console</div>
          </div>
        </Link>
      </div>

      {/* Nav links */}
      <nav aria-label="Admin Navigation" className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {ADMIN_NAV_SECTIONS.map((section, index) => (
          <div key={section.label ?? `section-${index}`}>
            {section.label && (
              <h2 className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                {section.label}
              </h2>
            )}
            <ul className="space-y-1">
              {section.items.map((item) => (
                <li key={item.href}>
                  <AdminNavLink
                    item={item}
                    active={isActive(pathname, item)}
                    onNavigate={onNavigate}
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer / User Profile */}
      <div className="border-t border-slate-800/80 p-3 bg-[#0f1118]">
        <AdminUserMenu />
      </div>
    </>
  );
}

function AdminNavLink({
  item,
  active,
  onNavigate,
}: {
  item: NavItem;
  active: boolean;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium transition-all duration-150",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500",
        active
          ? "bg-indigo-600/20 text-indigo-300 font-semibold border border-indigo-500/30 shadow-xs"
          : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-100"
      )}
    >
      <Icon
        className={cn(
          "size-4 shrink-0 transition-colors",
          active ? "text-indigo-400" : "text-slate-500 group-hover:text-slate-300"
        )}
        aria-hidden="true"
      />
      <span>{item.label}</span>
    </Link>
  );
}

function AdminUserMenu() {
  const { user, isLoading } = useSession();
  const logout = useLogout();

  if (isLoading) return <div className="h-10 rounded-xl bg-slate-800/60 animate-pulse" aria-hidden="true" />;

  if (!user) {
    return (
      <Link
        href="/login?redirect=/admin"
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3 py-2.5 text-center text-xs font-semibold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-500 transition-colors"
      >
        Sign in
      </Link>
    );
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className={cn(
            "flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors",
            "hover:bg-slate-800/60 focus-visible:outline-2 focus-visible:outline-indigo-500",
            "data-[state=open]:bg-slate-800/60"
          )}
        >
          <span
            aria-hidden="true"
            className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-tr from-indigo-600 to-violet-500 text-xs font-bold text-white shadow-xs"
          >
            {user.name.charAt(0).toUpperCase()}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xs font-semibold text-white">{user.name}</span>
            <span className="block truncate text-[11px] text-slate-400">{user.email}</span>
          </span>
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          side="top"
          sideOffset={8}
          className="z-50 min-w-[14rem] rounded-xl border border-slate-800 bg-[#161822] p-1.5 shadow-2xl backdrop-blur-xl"
        >
          <div className="px-2.5 py-2 border-b border-slate-800/80 mb-1">
            <div className="text-xs font-semibold text-white">{user.name}</div>
            <div className="text-[11px] text-indigo-400 font-mono mt-0.5">Role: {(user as any)?.role ?? "ADMIN"}</div>
          </div>
          <DropdownMenu.Item
            onSelect={() => logout.mutate()}
            className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-rose-400 outline-none data-[highlighted]:bg-rose-500/10 data-[highlighted]:text-rose-300 transition-colors"
          >
            <LogOut className="size-3.5" aria-hidden="true" />
            Sign out
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
