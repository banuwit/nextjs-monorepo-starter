/**
 * Tanggal dari teks bebas (tempelan Excel/Google Sheets) menjadi `yyyy-MM-dd`.
 * Fungsi murni tanpa zona waktu: hanya angka kalender yang dibaca dan divalidasi.
 */

const MONTHS: Record<string, number> = {
  jan: 1,
  january: 1,
  januari: 1,
  feb: 2,
  february: 2,
  februari: 2,
  mar: 3,
  march: 3,
  maret: 3,
  apr: 4,
  april: 4,
  may: 5,
  mei: 5,
  jun: 6,
  june: 6,
  juni: 6,
  jul: 7,
  july: 7,
  juli: 7,
  aug: 8,
  august: 8,
  agu: 8,
  agt: 8,
  agustus: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  okt: 10,
  oktober: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
  des: 12,
  desember: 12,
};

function build(year: number, month: number, day: number): string | undefined {
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day)
  )
    return undefined;
  if (year < 1900 || year > 2200 || month < 1 || month > 12 || day < 1)
    return undefined;
  if (day > new Date(Date.UTC(year, month, 0)).getUTCDate()) return undefined;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** Tahun dua digit dibaca sebagai 20xx (mis. `26` → 2026). */
const fullYear = (year: number, digits: number) =>
  digits <= 2 ? 2000 + year : year;

/**
 * Membaca tanggal yang lazim ditulis di spreadsheet:
 * - `2026-11-23`, `2026/11/23` (tahun lebih dulu)
 * - `23/11/2026`, `23-11-2026`, `23.11.2026`, `23/11/26` (hari lebih dulu)
 * - `11/23/2026` hanya bila bagian kedua lebih dari 12, jadi tidak mungkin bulan
 * - `23 Nov 2026`, `23 November 2026`, `23-Nov-26`, `Nov 23, 2026` (Inggris dan Indonesia)
 *
 * Mengembalikan `undefined` bila teks bukan tanggal yang sah.
 */
export function parseFlexibleDate(text: string): string | undefined {
  const value = text.trim();
  if (!value) return undefined;

  let match = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(value);
  if (match) return build(Number(match[1]), Number(match[2]), Number(match[3]));

  match = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2}|\d{4})$/.exec(value);
  if (match) {
    const first = Number(match[1]);
    const second = Number(match[2]);
    const year = fullYear(Number(match[3]), match[3]!.length);
    // Hari lebih dulu; bulan lebih dulu hanya bila itu satu-satunya bacaan yang sah.
    return second > 12 && first <= 12
      ? build(year, first, second)
      : build(year, second, first);
  }

  match = /^(\d{1,2})[\s-]+([a-z]+)\.?[\s-,]+(\d{2}|\d{4})$/i.exec(value);
  if (match) {
    const month = MONTHS[match[2]!.toLowerCase()];
    return month
      ? build(
          fullYear(Number(match[3]), match[3]!.length),
          month,
          Number(match[1]),
        )
      : undefined;
  }

  match = /^([a-z]+)\.?\s+(\d{1,2}),?\s+(\d{4})$/i.exec(value);
  if (match) {
    const month = MONTHS[match[1]!.toLowerCase()];
    return month ? build(Number(match[3]), month, Number(match[2])) : undefined;
  }

  return undefined;
}
