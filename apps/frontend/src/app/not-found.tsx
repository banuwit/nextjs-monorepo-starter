import type { Metadata } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found | Workspace" };

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 p-4 text-center">
      <svg
        aria-hidden="true"
        viewBox="0 0 320 200"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-full max-w-xs"
      >
        <ellipse cx="160" cy="176" rx="128" ry="10" className="fill-muted" />
        <g className="fill-card stroke-border" strokeWidth="4">
          <rect x="56" y="36" width="168" height="132" rx="12" />
          <path d="M56 66h168" />
        </g>
        <g className="fill-muted-foreground">
          <circle cx="74" cy="51" r="4" />
          <circle cx="88" cy="51" r="4" />
          <circle cx="102" cy="51" r="4" />
        </g>
        <text
          x="140"
          y="134"
          textAnchor="middle"
          className="fill-primary text-5xl font-bold"
        >
          404
        </text>
        <g className="stroke-primary" strokeWidth="8">
          <circle cx="222" cy="118" r="34" className="fill-background" />
          <path d="m247 143 27 27" />
        </g>
        <g className="stroke-muted-foreground" strokeWidth="5">
          <path d="M213 109c0-12 19-12 19 0 0 8-10 7-10 15" />
          <path d="M222 134v.5" />
        </g>
      </svg>
      <h1 className="text-2xl font-semibold tracking-tight">Page not found</h1>
      <p className="text-sm text-muted-foreground">The page you are looking for does not exist.</p>
      <Button nativeButton={false} render={<Link href="/dashboard" />}>
        Go to dashboard
      </Button>
    </main>
  );
}
