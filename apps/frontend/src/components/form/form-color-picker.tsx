"use client";

import { useEffect, useId, useSyncExternalStore } from "react";

import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerClear,
  ColorPickerContent,
  ColorPickerEyeDropper,
  ColorPickerFields,
  ColorPickerPanel,
  ColorPickerSlider,
  ColorPickerSwatches,
  ColorPickerTrigger,
} from "@/components/reui/color-picker";

const RECENT_LIMIT = 8;

const labels = {
  placeholder: "Pilih warna",
  panelLabel: "Pilih warna",
  openPicker: "Buka pemilih warna",
  area: "Warna",
  hue: "Rona",
  saturation: "Saturasi",
  brightness: "Kecerahan",
  format: "Format warna",
  eyeDropper: "Ambil warna dari layar",
  copy: "Salin warna",
  copied: "Tersalin",
  clear: "Kosongkan",
  swatches: "Contoh warna",
};

/** Common Tailwind colors (tailwindcss.com/docs/colors): shade 50 on top, 200 in the middle, 500 below. */
const TAILWIND_COLORS: Record<string, string[]> = {
  red: ["#fef2f2", "#ffc9c9", "#fb2c36"],
  orange: ["#fff7ed", "#ffd6a7", "#ff6900"],
  amber: ["#fffbeb", "#fee685", "#fe9a00"],
  green: ["#f0fdf4", "#b9f8cf", "#00c950"],
  teal: ["#f0fdfa", "#96f7e4", "#00bba7"],
  blue: ["#eff6ff", "#bedbff", "#2b7fff"],
  violet: ["#f5f3ff", "#ddd6ff", "#8e51ff"],
  pink: ["#fdf2f8", "#fccee8", "#f6339a"],
  slate: ["#f8fafc", "#e2e8f0", "#62748e"],
};
const SHADES = [50, 200, 500];
const TAILWIND_SWATCHES = SHADES.flatMap((shade, row) =>
  Object.entries(TAILWIND_COLORS).map(([name, shades]) => ({
    value: shades[row] as string,
    label: `${name} ${shade}`,
  })),
);

/**
 * Colors picked lately, shared by every picker on the page so a color chosen for one field
 * (e.g. Text color) is one click away in the next. Kept in memory only: it resets on reload.
 */
let recent: string[] = [];
const listeners = new Set<() => void>();
const NO_COLORS: string[] = [];

function remember(color: string) {
  const value = color.toLowerCase();
  if (recent[0] === value) return;
  recent = [value, ...recent.filter((item) => item !== value)].slice(
    0,
    RECENT_LIMIT,
  );
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export interface FormColorPickerProps {
  /** Uncontrolled initial value, a hex color such as `#047857`; `""` means no color. */
  defaultValue?: string;
  /** Fires with the hex color, or `""` when cleared, once a pick ends (not on every drag move). */
  onValueChange?: (value: string) => void;
  /** Trigger text when no color is set. Default: "Pilih warna". */
  placeholder?: string;
  /** Submitted with the surrounding `<form>` as a hex color; no color submits `""`. */
  name?: string;
  id?: string;
  required?: boolean;
  disabled?: boolean;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  "aria-labelledby"?: string;
}

/**
 * Hex color field for forms: a trigger showing the swatch and value, and a popover with the
 * saturation area, hue slider, eye dropper, value fields, and a row of recent colors (ReUI
 * color picker, "Recent colors" pattern). Clear empties the field.
 */
export function FormColorPicker({
  defaultValue = "",
  onValueChange,
  placeholder = "Pilih warna",
  "aria-invalid": invalid,
  ...props
}: FormColorPickerProps) {
  const recentLabelId = useId();
  const presetLabelId = useId();
  const colors = useSyncExternalStore(
    subscribe,
    () => recent,
    () => NO_COLORS,
  );

  // The color a record already has is offered to the other color fields of the form.
  useEffect(() => {
    if (defaultValue) remember(defaultValue);
  }, [defaultValue]);

  return (
    <ColorPicker
      {...props}
      i18n={{ labels }}
      defaultValue={defaultValue || null}
      invalid={invalid}
      onValueCommit={(next) => {
        if (next) remember(next);
        onValueChange?.(next ?? "");
      }}
    >
      <ColorPickerTrigger placeholder={placeholder} className="w-full" />
      <ColorPickerContent>
        <ColorPickerPanel>
          <ColorPickerArea />
          <div className="flex items-center gap-3">
            <ColorPickerEyeDropper />
            <ColorPickerSlider channel="hue" />
          </div>
          <ColorPickerFields />
          <div className="flex flex-col gap-2">
            <span
              id={presetLabelId}
              className="text-xs font-medium text-muted-foreground"
            >
              Warna Tailwind
            </span>
            <ColorPickerSwatches
              colors={TAILWIND_SWATCHES}
              aria-labelledby={presetLabelId}
              className="grid-cols-9"
            />
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex min-h-7 items-center justify-between gap-2">
              <span
                id={recentLabelId}
                className="text-xs font-medium text-muted-foreground"
              >
                Terakhir dipakai
              </span>
              <ColorPickerClear />
            </div>
            {colors.length > 0 ? (
              <ColorPickerSwatches
                colors={colors}
                aria-labelledby={recentLabelId}
              />
            ) : (
              <p className="text-xs text-muted-foreground">
                Warna yang dipilih muncul di sini.
              </p>
            )}
          </div>
        </ColorPickerPanel>
      </ColorPickerContent>
    </ColorPicker>
  );
}
