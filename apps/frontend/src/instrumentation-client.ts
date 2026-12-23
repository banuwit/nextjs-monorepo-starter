import { config } from "zod/v4/core";

// Berjalan sebelum kode halaman. Tanpa ini Zod mencoba `new Function`, yang ditolak CSP
// (`lib/csp.ts`) dan dilaporkan browser di setiap halaman meskipun validasi tetap jalan.
config({ jitless: true });
