# Authentication previews

| Menu    | Route      | Feature  | Visual reference                                                |
| ------- | ---------- | -------- | --------------------------------------------------------------- |
| Login 1 | `/login-1` | `auth-1` | [ReUI auth-20](https://reui.io/blocks/application/auth/auth-20) |
| Login 2 | `/login-2` | `auth-2` | [ReUI auth-1](https://reui.io/blocks/application/auth/auth-1)   |
| Login 3 | `/login-3` | `auth-3` | [ReUI auth-8](https://reui.io/blocks/application/auth/auth-8)   |
| Login 4 | `/login-4` | `auth-4` | [ReUI auth-4](https://reui.io/blocks/application/auth/auth-4)   |
| Login 5 | `/login-5` | `auth-5` | [ReUI auth-18](https://reui.io/preview/base/auth-18)            |
| Login 6 | `/login-6` | `auth-6` | [Lahans Design System](https://lahans-design-system.vercel.app/login) |

Login 1–5 are independent implementations based on the publicly visible previews, using this project's Base UI components and theme tokens. They are **not installed copies of the licensed ReUI Pro registry source**. The registry requires a ReUI license key that is not configured in this project.

The [MIT license](LICENSE) is preserved for the Google mark reused from WIT. Studio. It does not license ReUI Pro blocks. No ReUI source license is asserted for these independent layouts.

All pages are frontend previews. Login 1–6 use native required-field validation and a password visibility toggle. Submitting redirects straight to `/dashboard` without sending or storing credentials or creating a session. On Login 1–5, social sign-in, password recovery, and account creation open explanatory dialogs. Public registration remains unavailable. The application root redirects to Login 1 (`/login-1`).

Login 5 uses a 5/12 testimonial panel and a 7/12 form panel on desktop, with the testimonial hidden below the large breakpoint. Its quote and example brand names are sample content from the ReUI preview, not endorsements of WIT. Studio.

Login 6 follows the login page of the Lahans Design System, a project built on this starter: a dark brand panel (1.15fr) with animated line ribbons drawn on a canvas (`auth-6/utils/auth-waves.ts`), next to an email/password form (1fr) with a "Keep me signed in" checkbox and no social sign-in. Layout, spacing, copy, ribbon parameters, and panel colors match the reference; the logo and product name are WIT. Studio, like the other variants. The ribbon and gradient colors are fixed and do not follow Primary Color. The app names (Lens, Impact, Builder, Connect) are sample content from the reference. The panel stacks above the form below the large breakpoint, and the animation pauses in hidden tabs and renders one still frame under reduced motion.

Login 4 is based only on the public description of auth-4 (framed card on a noise background, Google/Apple/GitHub row, Privacy/Terms/Status footer); the block source is not publicly available.

Images:

- Login 2, light/dark: original abstract renders made for this project (ribbons with the WIT. red dot), 1080×1500.
- Login 3: local copy of the Unsplash photograph https://images.unsplash.com/photo-1504384308090-c894fdcc538d
- Login 5 avatar: original clay-style 3D illustration made for this project; not a real person.

The brand mark is the WIT. wordmark (`public/wit-logo-black.png`, `public/wit-logo-white.png`) rendered by `@/components/app-logo`.

The new pages inherit font, theme, scale, radius, and primary-color preferences from the root provider. They intentionally render outside the dashboard shell.
