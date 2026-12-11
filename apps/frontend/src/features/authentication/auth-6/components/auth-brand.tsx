import Link from "next/link";

import { AppLogo } from "@/components/app-logo";

// Dipakai di panel brand gelap (`.dark`), sehingga AppLogo menampilkan varian putih.
export function AuthBrand() {
  return (
    <Link
      href="/dashboard"
      aria-label="WIT. Studio — back to dashboard"
      className="inline-flex items-center self-start rounded-md outline-none focus-visible:ring-2 focus-visible:ring-white/70"
    >
      <AppLogo className="w-20 lg:w-24" preload />
    </Link>
  );
}
