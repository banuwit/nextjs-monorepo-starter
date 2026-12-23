"use client";

import type { ReactNode } from "react";

import { useEmbedded } from "@/components/window/window-store";

/** Bagian shell yang tidak dirender di halaman di dalam floating window. */
export function WindowHidden({ children }: { children: ReactNode }) {
  return useEmbedded() ? null : children;
}
