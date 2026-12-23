/**
 * UUID v4. Pengganti `crypto.randomUUID`, yang hanya ada di HTTPS atau localhost;
 * `getRandomValues` juga tersedia saat aplikasi dibuka lewat alamat jaringan (http://192.168.x.x).
 */
export function createId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const hex = Array.from(bytes, (byte, index) => {
    // Bit versi (4) dan varian (10xx) sesuai RFC 9562.
    const value =
      index === 6 ? (byte & 0x0f) | 0x40 : index === 8 ? (byte & 0x3f) | 0x80 : byte;
    return value.toString(16).padStart(2, "0");
  }).join("");
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
}
