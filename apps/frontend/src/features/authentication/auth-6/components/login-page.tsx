import { AuthBrand } from "./auth-brand";
import { AuthWaves } from "./auth-waves";
import { CredentialsForm } from "./credentials-form";

// Contoh nama aplikasi dari desain acuan; lihat ../../README.md.
const apps = [
  { name: "Lens", color: "color-mix(in oklch, #E92229 90%, white)" },
  { name: "Impact", color: "color-mix(in oklch, #F8C212 100%, white)" },
  { name: "Builder", color: "color-mix(in oklch, #203468 60%, white)" },
  { name: "Connect", color: "color-mix(in oklch, #006A3B 75%, white)" },
];

// Mengikuti halaman login Lahans Design System. See ../../README.md.
export function LoginPage() {
  return (
    <main className="grid min-h-dvh gap-2 bg-background p-2 text-foreground lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-0 lg:p-3">
      <aside className="dark relative isolate flex flex-col justify-between gap-6 overflow-hidden rounded-2xl bg-[#0a0a0a] p-6 text-white sm:min-h-88 sm:gap-10 sm:p-10 lg:min-h-0 lg:rounded-3xl lg:p-14">
        <AuthWaves />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_top,#0a0a0a_8%,color-mix(in_oklch,#0a0a0a_55%,transparent)_38%,transparent_68%)]"
        />
        <AuthBrand />
        <div className="flex animate-in flex-col gap-6 delay-300 duration-700 fill-mode-both fade-in slide-in-from-bottom-4 motion-reduce:animate-none lg:gap-8">
          <div className="flex max-w-lg flex-col gap-3">
            <p className="font-heading text-2xl font-semibold tracking-tight text-balance sm:text-3xl lg:text-5xl lg:leading-[1.05]">
              One workspace for every team.
            </p>
            <p className="max-w-md text-sm text-pretty text-white/65 max-sm:hidden lg:text-base">
              People, sales, and daily operations, together across every WIT.
              Studio app.
            </p>
          </div>
          <div className="max-sm:hidden">
            <ul
              aria-label="WIT. Studio apps"
              className="flex flex-wrap gap-x-6 gap-y-2 border-t border-white/10 pt-5 text-sm text-white/75"
            >
              {apps.map((app) => (
                <li key={app.name} className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full"
                    style={{ backgroundColor: app.color }}
                  />
                  {app.name}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>
      <section className="flex items-center justify-center px-4 py-8 sm:px-10 sm:py-10 lg:px-14 lg:py-12">
        <div className="flex w-full max-w-sm flex-col gap-8">
          <div className="flex flex-col gap-2">
            <h1 className="font-heading text-3xl font-semibold tracking-tight">
              Sign in to WIT. Studio
            </h1>
            <p className="text-sm text-muted-foreground">
              Use your work account to continue.
            </p>
          </div>
          <CredentialsForm />
        </div>
      </section>
    </main>
  );
}
