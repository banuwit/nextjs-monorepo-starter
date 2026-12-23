type CsvValue = string | number;

/** Excel menjalankan sel berawalan ini sebagai formula; `'` di depannya membuatnya teks. */
const FORMULA_START = /^'*[=+\-@\t\r\n]/;

function escapeCsv(value: CsvValue) {
  let text = String(value);
  // Angka seperti -5 bukan formula dan tetap harus terbaca sebagai angka.
  if (FORMULA_START.test(text) && !Number.isFinite(Number(text))) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

/** Diawali BOM, supaya Excel membaca UTF-8 dengan benar. */
export function toCsv(header: readonly string[], rows: readonly CsvValue[][]) {
  return (
    "\uFEFF" +
    [header, ...rows].map((row) => row.map(escapeCsv).join(",")).join("\r\n") +
    "\r\n"
  );
}

/**
 * Kebalikan `toCsv`: baris berisi sel, termasuk header dan baris kosong, sehingga
 * indeks baris sama dengan nomor baris di Excel. Pemisah `;` (Excel berbahasa
 * Indonesia) dan tab (sel yang disalin dari spreadsheet) dikenali dari baris pertama. Melempar error bila ada kutip yang tidak ditutup.
 */
export function parseCsv(text: string): string[][] {
  const input = text.replace(/^\uFEFF/, "");
  const header = input.split(/[\r\n]/, 1)[0] ?? "";
  const separator = header.includes("\t")
    ? "\t"
    : header.includes(";") && !header.includes(",")
      ? ";"
      : ",";
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  function endCell() {
    row.push(FORMULA_START.test(cell) ? cell.replace(/^'/, "") : cell);
    cell = "";
  }
  function endRow() {
    endCell();
    rows.push(row);
    row = [];
  }

  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    if (quoted) {
      if (char !== '"') cell += char;
      else if (input[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = false;
    } else if (char === '"' && cell === "") quoted = true;
    else if (char === separator) endCell();
    else if (char === "\n" || char === "\r") {
      if (char === "\r" && input[i + 1] === "\n") i++;
      endRow();
    } else cell += char;
  }
  if (quoted) throw new Error("Tanda kutip di file CSV tidak ditutup.");
  if (cell !== "" || row.length > 0) endRow();
  return rows;
}

/** Downloads rows as a CSV file. Call from an event handler only. */
export function downloadCsv(
  filename: string,
  header: readonly string[],
  rows: readonly CsvValue[][],
) {
  const url = URL.createObjectURL(
    new Blob([toCsv(header, rows)], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
