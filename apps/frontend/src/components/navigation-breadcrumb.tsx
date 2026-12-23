"use client";

import {
  createContext,
  Fragment,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  type NavigationItem,
  useAppNavigation,
} from "@/components/layout/app-navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

function findNavigationTrail(
  items: NavigationItem[],
  pathname: string,
  ancestors: NavigationItem[] = [],
): NavigationItem[] | undefined {
  for (const item of items) {
    const trail = [...ancestors, item];

    if (item.items?.length) {
      const match = findNavigationTrail(item.items, pathname, trail);
      if (match) return match;
      continue;
    }

    if (pathname === item.url || pathname.startsWith(`${item.url}/`)) {
      return trail;
    }
  }
}

type CurrentPage = { pathname: string; title: string };

const CurrentPageContext = createContext<{
  page: CurrentPage | null;
  setPage: (page: CurrentPage) => void;
} | null>(null);

/** Membawa nama halaman detail (mis. nama produk) dari PageHeading ke breadcrumb di header. */
export function BreadcrumbProvider({ children }: { children: ReactNode }) {
  const [page, setPage] = useState<CurrentPage | null>(null);
  return (
    <CurrentPageContext.Provider value={{ page, setPage }}>
      {children}
    </CurrentPageContext.Provider>
  );
}

/**
 * Jejak menu halaman aktif. Di desktop tampil di header; PageHeading menampilkannya di
 * atas judul hanya di mobile dan di dalam floating window, yang tidak punya header itu.
 */
export function NavigationBreadcrumb({
  currentPage,
  className,
}: {
  /** Diisi PageHeading; tanpa ini nama halaman diambil dari BreadcrumbProvider. */
  currentPage?: string;
  className?: string;
}) {
  const pathname = usePathname();
  const context = useContext(CurrentPageContext);
  const setPage = context?.setPage;
  useEffect(() => {
    if (currentPage) setPage?.({ pathname, title: currentPage });
  }, [currentPage, pathname, setPage]);
  const navigation = useAppNavigation();
  const currentPath = pathname === "/dashboard" ? "/dashboard/main" : pathname;
  const trail = navigation
    .map((section) => findNavigationTrail(section.items, currentPath))
    .find((match) => match);

  if (!trail?.length) return null;

  const lastItem = trail.at(-1)!;
  const isNavigationPage = currentPath === lastItem.url;
  const parents = isNavigationPage ? trail.slice(0, -1) : trail;
  const shared =
    context?.page?.pathname === pathname ? context.page.title : undefined;
  const page = isNavigationPage ? lastItem.title : (currentPage ?? shared);

  return (
    <Breadcrumb className={className}>
      <BreadcrumbList className="flex-nowrap text-xs whitespace-nowrap">
        {parents.map((item, index) => (
          <Fragment key={`${item.title}:${item.url}`}>
            {/* Mobile: hanya induk terdekat; nama halaman sudah ada di <h1>. */}
            <BreadcrumbItem
              className={
                index === parents.length - 1
                  ? "min-w-0"
                  : "min-w-0 max-md:hidden"
              }
            >
              {item.url.startsWith("/") ? (
                <BreadcrumbLink
                  render={<Link href={item.url} />}
                  className="truncate"
                >
                  {item.title}
                </BreadcrumbLink>
              ) : (
                <span className="truncate">{item.title}</span>
              )}
            </BreadcrumbItem>
            {page && <BreadcrumbSeparator className="max-md:hidden" />}
          </Fragment>
        ))}
        {page && (
          <BreadcrumbItem
            className={parents.length ? "min-w-0 max-md:hidden" : "min-w-0"}
          >
            <BreadcrumbPage className="truncate">{page}</BreadcrumbPage>
          </BreadcrumbItem>
        )}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
