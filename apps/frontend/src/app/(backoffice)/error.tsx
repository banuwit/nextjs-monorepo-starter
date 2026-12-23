"use client";

import { Button } from "@/components/ui/button";

// Di dalam shell: sidebar dan header tetap ada saat satu halaman gagal. Error di luar
// shell (atau di layout ini sendiri) ditangani app/error.tsx.
export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-4 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="text-sm text-muted-foreground">The page could not be shown.</p>
      <Button onClick={() => retry()}>Try again</Button>
    </div>
  );
}
