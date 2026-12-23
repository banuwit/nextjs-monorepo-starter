import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppHeader } from "@/components/layout/app-header";
import { AppMultiSidebar } from "@/components/layout/app-multi-sidebar";
import { AppMultiSidebarHeader } from "@/components/layout/app-multi-sidebar-header";
import { AppMultiSidebarPanel } from "@/components/layout/app-multi-sidebar-panel";
import { AppSidebarHeader } from "@/components/layout/app-sidebar-header";
import { MobileNavigationMenu } from "@/components/layout/mobile-navigation-menu";
import { TeamSwitcherProvider } from "@/components/layout/team-switcher";
import { BreadcrumbProvider } from "@/components/navigation-breadcrumb";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/toast";
import { WindowHidden } from "@/components/window/window-hidden";
import { WindowLayer } from "@/components/window/window-layer";
import { NotificationCenter } from "@/features/notification/components/notification-center";
import { profile } from "@/mocks/profile.mock";
import { UnsavedChangesProvider } from "@/providers/unsaved-changes-provider";

// Data contoh sampai session Better Auth tersedia.
const user = { name: profile.name, email: profile.workEmail };

export default function BackofficeLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <UnsavedChangesProvider>
      <TeamSwitcherProvider>
        <a
          href="#main-content"
          className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-2 focus-visible:left-2 focus-visible:z-50 focus-visible:rounded-md focus-visible:bg-card focus-visible:px-3 focus-visible:py-2 focus-visible:text-sm focus-visible:font-medium focus-visible:shadow-lg focus-visible:ring-2 focus-visible:ring-ring"
        >
          Skip to main content
        </a>
        <BreadcrumbProvider>
          <SidebarProvider>
            <WindowHidden>
              <AppMultiSidebar user={user}>
                <AppSidebar user={user} />
              </AppMultiSidebar>
            </WindowHidden>
            <SidebarInset className="min-w-0 pb-(--mobile-nav-height)">
              <WindowHidden>
                <AppMultiSidebarHeader
                  user={user}
                  notifications={<NotificationCenter />}
                >
                  <AppSidebarHeader
                    user={user}
                    notifications={<NotificationCenter />}
                  />
                </AppMultiSidebarHeader>
                <AppHeader user={user} notifications={<NotificationCenter />} />
              </WindowHidden>
              <AppMultiSidebarPanel>
                {/* Mode floating window (tombol di header): window mengambang di atas konten. */}
                <WindowHidden>
                  <WindowLayer />
                </WindowHidden>
                {/* Target skip link: sesudah header dan menu, tepat sebelum konten. */}
                <span
                  id="main-content"
                  tabIndex={-1}
                  className="outline-none"
                />
                {children}
              </AppMultiSidebarPanel>
            </SidebarInset>
            <WindowHidden>
              <MobileNavigationMenu />
            </WindowHidden>
          </SidebarProvider>
        </BreadcrumbProvider>
        <Toaster />
      </TeamSwitcherProvider>
    </UnsavedChangesProvider>
  );
}
