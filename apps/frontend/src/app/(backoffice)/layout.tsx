import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppHeader } from "@/components/layout/app-header";
import { AppMultiSidebar } from "@/components/layout/app-multi-sidebar";
import { AppMultiSidebarHeader } from "@/components/layout/app-multi-sidebar-header";
import { AppMultiSidebarPanel } from "@/components/layout/app-multi-sidebar-panel";
import { AppSidebarHeader } from "@/components/layout/app-sidebar-header";
import { TeamSwitcherProvider } from "@/components/layout/team-switcher";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { profile } from "@/mocks/profile.mock";

// Data contoh sampai session Better Auth tersedia.
const user = { name: profile.name, email: profile.workEmail };

export default function BackofficeLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <TeamSwitcherProvider>
      <a
        href="#main-content"
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-2 focus-visible:left-2 focus-visible:z-50 focus-visible:rounded-md focus-visible:bg-card focus-visible:px-3 focus-visible:py-2 focus-visible:text-sm focus-visible:font-medium focus-visible:shadow-lg focus-visible:ring-2 focus-visible:ring-ring"
      >
        Skip to main content
      </a>
      <SidebarProvider>
        <AppMultiSidebar user={user}>
          <AppSidebar />
        </AppMultiSidebar>
        <SidebarInset className="min-w-0">
          <AppMultiSidebarHeader user={user}>
            <AppSidebarHeader user={user} />
          </AppMultiSidebarHeader>
          <AppHeader user={user} />
          <AppMultiSidebarPanel>
            {/* Target skip link: sesudah header dan menu, tepat sebelum konten. */}
            <span id="main-content" tabIndex={-1} className="outline-none" />
            {children}
          </AppMultiSidebarPanel>
        </SidebarInset>
      </SidebarProvider>
    </TeamSwitcherProvider>
  );
}
