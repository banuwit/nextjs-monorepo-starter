import type { ComponentProps } from "react";

import { Badge } from "@/components/ui/badge";
import { StatusBadge, type BadgeTone } from "@/components/status-badge";
import { cn } from "@/lib/utils";

/**
 * Badge painted from one hex color stored with a record, e.g. a parameter's marker color. Only the
 * hue and part of the chroma are kept: lightness is fixed per theme (`light-dark()` follows the
 * app's `color-scheme`), so the text stays readable for any color. No color: the neutral
 * `StatusBadge`. For a status with a fixed meaning, use `StatusBadge` with a tone instead.
 */
export function ColorBadge({
  color,
  className,
  style,
  ...props
}: Omit<ComponentProps<typeof Badge>, "variant" | "color"> & {
  color?: string | null;
}) {
  if (!color)
    return <StatusBadge className={className} style={style} {...props} />;
  const shade = (lightness: number, chroma: number) =>
    `oklch(from ${color} ${lightness} calc(c * ${chroma}) h)`;
  return (
    <Badge
      variant="outline"
      className={cn("font-medium", className)}
      style={{
        color: `light-dark(${shade(0.42, 0.8)}, ${shade(0.87, 0.6)})`,
        borderColor: `light-dark(${shade(0.88, 0.35)}, ${shade(0.4, 0.5)})`,
        backgroundColor: `light-dark(${shade(0.97, 0.12)}, ${shade(0.26, 0.4)})`,
        ...style,
      }}
      {...props}
    />
  );
}

/** Label of a picker option: a `StatusBadge` when it has a tone, otherwise a `ColorBadge`. */
export function OptionBadge({
  option,
}: {
  option: { label: string; tone?: BadgeTone; badgeColor?: string };
}) {
  return option.tone ? (
    <StatusBadge tone={option.tone}>{option.label}</StatusBadge>
  ) : (
    <ColorBadge color={option.badgeColor}>{option.label}</ColorBadge>
  );
}
