"use client";

import { useEffect, useRef, useState } from "react";
import type { renderPdfPages } from "@/lib/pdf/render-pdf-pages";

export type PdfPages = Awaited<ReturnType<typeof renderPdfPages>>;

type PdfFile<T> = { url: string; name: string; source: T; pages: PdfPages };

/** What `PdfPreview` reads; `usePdfDocument` returns it. */
export type PdfOutput = {
  file: { url: string; name: string; pages: PdfPages } | null;
  /** The file belongs to the current `source` (not an older edit). */
  ready: boolean;
  busy: boolean;
  /** `enabled`: the source is complete enough to build a document. */
  valid: boolean;
  error: string;
  message: string;
  download: () => void;
  retry: () => void;
};

/**
 * Builds a PDF from `source` and renders its pages for `PdfPreview`. Rebuilds when `source` changes
 * (compared by identity, so keep it stable between renders); builds are queued, and a superseded
 * edit never replaces a newer preview. `build` must be a stable function (declare it at module level).
 */
export function usePdfDocument<T>({
  source,
  enabled,
  build,
  filename,
  debounceMs = 0,
}: {
  source: T;
  enabled: boolean;
  build: (source: T) => Promise<Blob>;
  /** File name of the download, with extension. */
  filename: string;
  /** Wait for this long after the last change before building, e.g. while a form is typed in. */
  debounceMs?: number;
}): PdfOutput {
  const [file, setFile] = useState<PdfFile<T> | null>(null);
  const [failure, setFailure] = useState<{ source: T; message: string } | null>(
    null,
  );
  const [message, setMessage] = useState("");
  const [retry, setRetry] = useState(0);
  const currentUrl = useRef<string | null>(null);
  const queue = useRef(Promise.resolve());
  const name = useRef(filename);
  useEffect(() => {
    name.current = filename;
  }, [filename]);

  useEffect(
    () => () => {
      if (currentUrl.current) URL.revokeObjectURL(currentUrl.current);
    },
    [],
  );

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      queue.current = queue.current.then(async () => {
        if (cancelled) return;
        setFailure(null);
        try {
          const blob = await build(source);
          if (cancelled) return;
          const { renderPdfPages } = await import("@/lib/pdf/render-pdf-pages");
          const pages = await renderPdfPages(blob);
          if (cancelled) return;
          if (currentUrl.current) URL.revokeObjectURL(currentUrl.current);
          const url = URL.createObjectURL(blob);
          currentUrl.current = url;
          setFile({ url, name: name.current, source, pages });
        } catch {
          if (!cancelled)
            setFailure({
              source,
              message:
                "The preview could not be created. Your changes are still here. Please try again.",
            });
        }
      });
    }, debounceMs);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [source, enabled, build, debounceMs, retry]);

  const ready = enabled && file?.source === source;
  const error = failure?.source === source ? failure.message : "";
  const busy = enabled && !ready && !error;

  function download() {
    if (!file || !ready) return;
    const anchor = document.createElement("a");
    anchor.href = file.url;
    anchor.download = file.name;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setMessage(`Download started: ${file.name}`);
  }

  return {
    file,
    ready,
    busy,
    valid: enabled,
    error,
    message,
    download,
    retry: () => {
      setFailure(null);
      setRetry((value) => value + 1);
    },
  };
}
