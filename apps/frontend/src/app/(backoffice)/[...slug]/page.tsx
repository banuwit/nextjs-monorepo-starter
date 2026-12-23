import type { Metadata } from "next";
import { notFound } from "next/navigation";

// Tanpa ini judul tab kembali ke judul root setelah hydration.
export const metadata: Metadata = { title: "Page not found | Workspace" };

// URL tanpa halaman: tampilkan (backoffice)/not-found.tsx di dalam sidebar dan header.
// Route lain selalu menang atas catch-all ini.
export default function Page() {
  notFound();
}
