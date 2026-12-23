"use client";

import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useReturnHref } from "@/hooks/use-return-href";

/** Icon link to the parent page, with the filters the user left there. */
export function BackButton({ href }: { href: string }) {
  const returnHref = useReturnHref(href);
  return (
    <Button
      variant="outline"
      size="icon-sm"
      nativeButton={false}
      aria-label="Back"
      title="Back"
      render={<Link href={returnHref} />}
    >
      <ArrowLeftIcon />
    </Button>
  );
}
