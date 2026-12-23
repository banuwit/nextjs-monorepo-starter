import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { cookies, headers } from "next/headers";
import { WindowBridge } from "@/components/window/window-bridge";
import { embedScript } from "@/components/window/window-config";
import { NONCE_HEADER } from "@/lib/csp";
import { cn } from "@/lib/utils";
import {
  readPreferences,
  preferencesBootScript,
  preferenceColorStyle,
  preferenceGlassStyle,
} from "@/lib/preferences-config";
import { PreferencesProvider } from "@/providers/preferences-provider";

const inter = localFont({
  src: "./fonts/Inter-latin.woff2",
  weight: "100 900",
  variable: "--font-inter",
  preload: false,
});
const nunito = localFont({
  src: "./fonts/Nunito-latin.woff2",
  weight: "200 1000",
  variable: "--font-nunito",
  preload: false,
});
const roboto = localFont({
  src: "./fonts/Roboto-latin.woff2",
  weight: "100 900",
  variable: "--font-roboto",
  preload: false,
});
const dmSans = localFont({
  src: "./fonts/DMSans-latin.woff2",
  weight: "100 1000",
  variable: "--font-dm-sans",
  preload: false,
});
const manrope = localFont({
  src: "./fonts/Manrope-latin.woff2",
  weight: "200 800",
  variable: "--font-manrope",
  preload: false,
});
const plusJakartaSans = localFont({
  src: "./fonts/PlusJakartaSans-latin.woff2",
  weight: "200 800",
  variable: "--font-plus-jakarta-sans",
  preload: false,
});
const poppins = localFont({
  src: [
    { path: "./fonts/Poppins-400-latin.woff2", weight: "400" },
    { path: "./fonts/Poppins-500-latin.woff2", weight: "500" },
    { path: "./fonts/Poppins-600-latin.woff2", weight: "600" },
    { path: "./fonts/Poppins-700-latin.woff2", weight: "700" },
  ],
  variable: "--font-poppins",
  preload: false,
});
const raleway = localFont({
  src: "./fonts/Raleway-latin.woff2",
  weight: "100 900",
  variable: "--font-raleway",
  preload: false,
});

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: "Workspace",
  description: "Backoffice starter with sample data.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const values = readPreferences((await cookies()).toString());
  const nonce = (await headers()).get(NONCE_HEADER) ?? undefined;
  return (
    <html
      lang="en"
      className={cn(
        "font-sans",
        geistSans.variable,
        geistMono.variable,
        inter.variable,
        nunito.variable,
        roboto.variable,
        dmSans.variable,
        manrope.variable,
        plusJakartaSans.variable,
        poppins.variable,
        raleway.variable,
        values.themeMode === "dark" && "dark",
      )}
      data-theme-mode={values.themeMode}
      data-theme-style={values.themeStyle}
      data-glass-blur={values.glassBlur}
      data-glass-opacity={values.glassOpacity}
      data-font={values.font}
      data-heading-font={values.headingFont}
      data-content-layout={values.contentLayout}
      data-sidebar-style={values.sidebarStyle}
      data-primary-color={values.primaryColor}
      data-sidebar-color={values.sidebarColor}
      data-header-color={values.headerColor}
      data-app-body-color={values.appBodyColor}
      data-border-radius={values.borderRadius}
      data-scale={values.scale}
      style={
        {
          ...preferenceColorStyle("primaryColor", values.primaryColor),
          ...preferenceColorStyle("sidebarColor", values.sidebarColor),
          ...preferenceColorStyle("headerColor", values.headerColor),
          ...preferenceColorStyle("appBodyColor", values.appBodyColor),
          ...preferenceGlassStyle(values),
        } as React.CSSProperties
      }
      suppressHydrationWarning
    >
      <head>
        <script
          nonce={nonce}
          // Browser menyembunyikan nilai `nonce` dari DOM setelah dibaca.
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            // embedScript terakhir: halaman di dalam floating window mengikuti induknya.
            __html: preferencesBootScript(values) + embedScript(),
          }}
        />
      </head>
      <body>
        <PreferencesProvider initialValues={values}>
          {/* Hanya bekerja di halaman yang dimuat di dalam floating window. */}
          <WindowBridge />
          {children}
        </PreferencesProvider>
      </body>
    </html>
  );
}
