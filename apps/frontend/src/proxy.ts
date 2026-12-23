import { NextResponse, type NextRequest } from "next/server";

import { contentSecurityPolicy, NONCE_HEADER } from "@/lib/csp";

/** Meneruskan request ke halaman dengan CSP ber-nonce baru (lihat `lib/csp.ts`). */
export function proxy(request: NextRequest) {
  const nonce = btoa(crypto.randomUUID());
  const policy = contentSecurityPolicy(
    nonce,
    process.env.NODE_ENV === "development",
  );
  const headers = new Headers(request.headers);
  headers.set(NONCE_HEADER, nonce);
  headers.set("Content-Security-Policy", policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  return response;
}

export const config = {
  // Semua halaman kecuali API, aset Next.js, dan file statis (nama berekstensi).
  matcher: ["/((?!api/|_next/|.*\\.[\\w]+$).*)"],
};
