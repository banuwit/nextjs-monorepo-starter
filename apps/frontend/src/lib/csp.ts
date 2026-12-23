/**
 * Content-Security-Policy halaman, dipasang `proxy.ts` dengan nonce baru per request. Next.js membaca
 * nonce dari header CSP request untuk script miliknya; script inline aplikasi memakai `NONCE_HEADER`.
 *
 * - `script-src`: hanya script ber-nonce dan yang dimuat olehnya (`strict-dynamic`); `wasm-unsafe-eval`
 *   untuk WebAssembly (Excalidraw, PDF). `unsafe-eval` hanya di development (React dev tools).
 * - `style-src 'unsafe-inline'`: atribut `style` dipakai luas dan tidak bisa diberi nonce.
 * - `connect-src`/`font-src`: ubin peta OpenFreeMap dan font Excalidraw (`esm.sh`). Tambahkan origin
 *   API di sini bila berbeda dari origin aplikasi.
 * - `frame-ancestors 'self'`: floating window memuat halaman aplikasi di iframe same-origin.
 */
export const NONCE_HEADER = "x-nonce";

export function contentSecurityPolicy(nonce: string, dev: boolean) {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' 'wasm-unsafe-eval'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data: https://esm.sh",
    `connect-src 'self' data: blob: https://tiles.openfreemap.org${dev ? " ws: wss:" : ""}`,
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
  ].join("; ");
}
