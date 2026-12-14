# Expert Resumes

A resume builder that runs entirely in the browser. Fill in the form, watch the page take shape, check it against a job post, and download a text-based PDF. Nothing is uploaded and there is no account: resumes are saved on the device.

It started as a marketing site with a half-wired builder and an Express/MongoDB backend. It is now a working product with the backend removed (see [Why there is no backend](#why-there-is-no-backend)).

| Builder | Review checks |
| --- | --- |
| ![Builder with live preview](docs/screenshots/builder.png) | ![Review panel](docs/screenshots/review.png) |
| **Job match** | **Modern template** |
| ![Job match panel](docs/screenshots/job-match.png) | ![Modern template, plum accent](docs/screenshots/modern-template.png) |
| **Your resumes** | **Home** |
| ![Resumes dialog](docs/screenshots/library.png) | ![Home page](docs/screenshots/home.png) |

On a phone the builder switches between **Edit** and **Preview & review**:

<img src="docs/screenshots/mobile-edit.png" alt="Builder on a phone, edit view" width="240"> <img src="docs/screenshots/mobile-preview.png" alt="Builder on a phone, preview view" width="240">

## Features

**Builder**
- Sections for contact details, summary, experience, projects, education and skills. Entries can be added, reordered and removed; removing shows an **Undo** toast.
- Live preview drawn from the same document model the PDF uses, so what you see is what you get (line breaks can differ by a word or two; the page count in the preview is an estimate).
- Two templates (Classic, Modern), five accent colours, A4 or US Letter, comfortable or compact spacing.
- **Download PDF** produces real, selectable text in reading order, with no icons, tables, columns or images in the body. The PDF library (pdfmake and its fonts) is loaded only when you click the button.
- Autosave to `localStorage`, with a visible status ("Saving…", "Saved on this device", "Could not save").

**Review and job match**
- **Review** runs checks on the resume itself: missing or incomplete contact details and links, weak openers ("responsible for", "worked on"), lines with no figure, repeated first words, summaries that are too short or long, jobs or degrees whose dates run backwards, thin or very long sections, characters the PDF font cannot draw, and total length. Each finding says why it matters and has a **Go to field** button. Findings are either *fix* (something is broken) or *tip* (a judgement call).
- **Job match** compares a pasted job post with your resume. It lists the skills and terms the post asks for that your resume does and does not contain, and can add a missing skill with one click (with Undo). It is a keyword overlap, not an "ATS score": no tool outside a real applicant tracking system can know what that system scores. Only add skills that are true.

**Your resumes**
- Keep several versions (one per role). Duplicate, rename, delete (with an inline confirmation) and switch between them.
- Export one resume or everything as JSON, and import it again on another device. Imports are validated and size-limited, and unknown or hostile data is ignored rather than trusted.
- Two tabs open at once: the second one is told when the first has saved something newer, instead of silently overwriting it.

**Site**
- Home, services, about and contact pages. The contact form validates inline, moves focus to an error summary, has a honeypot field, and shows real success and failure states.
- No analytics, no third-party requests, self-hosted fonts.

## Stack

- Nuxt 3 (Vue 3, Vite), Pinia, Tailwind CSS 3 (the original stack)
- pdfmake for PDF generation (lazy-loaded)
- Fontsource packages for Inter, Newsreader and Roboto (no Google Fonts requests)
- Node's built-in test runner for unit tests

Removed: Express, Mongoose, `cors`, `dotenv`, `body-parser`, `pdfkit`, the Google Analytics module and Font Awesome (icons are inline SVG).

## Getting started

Requires Node 20 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

```bash
npm test           # unit tests (resume model, document, PDF, checks, job match, storage)
npm run build      # production server build
npm run generate   # static site in .output/public, deployable to any static host
npm run preview
```

### Configuration

There are no secrets and no required settings. One optional public setting:

| Variable | Purpose |
| --- | --- |
| `NUXT_PUBLIC_CONTACT_ENDPOINT` | If set, the contact form sends its JSON here (a form service or your own API). If empty, messages are saved in the visitor's browser and the page says so. |

Anything under `runtimeConfig.public` is shipped to the browser, so never put a key in it. See `.env.example`.

## Why there is no backend

The old server needed a MongoDB connection string to start, its PDF route never produced a PDF, and the client never sent the form's data to it. A resume is personal data, and the product works without a server, so the server was removed rather than repaired:

- **Storage** is `lib/storage.js` (namespaced `localStorage` with a memory fallback, corrupt-record quarantine and quota detection) behind `stores/resume.js`. To add accounts later, replace the persistence calls in that store with API calls; the rest of the app only talks to the store.
- **Contact** goes through `composables/useContact.js`, which already supports posting to a remote endpoint.
- **PDF** is generated in the browser from the same document model as the preview.

## Project structure

```
lib/             Pure logic with unit tests: resume model and validation, design tokens,
                 document builder, pdf definition, review checks, job matching, storage
stores/resume.js Pinia store: library, active resume, autosave, import/export
composables/     PDF export, downloads, toasts, contact form, focus helpers
components/
  builder/       Form sections, preview, review and job match panels, resumes dialog
  site/          Header, footer, logo, resume thumbnails
  ui/            Icons, toasts, segmented control
pages/           index, services, about, contact, create-resume
tests/           node --test suites (52 tests, including real PDFs read back with pdftotext)
```

## Data and privacy

- Everything is stored under the `expert-resumes:v1:` prefix in `localStorage`. Clearing site data removes it.
- The example resume uses a fictional person and employers. Nothing is sent anywhere unless you set `NUXT_PUBLIC_CONTACT_ENDPOINT` and submit the contact form.
- JSON export format: `{ "app": "expert-resumes", "version": 1, "exportedAt": "<ISO date>", "resumes": [ ... ] }`. Import also accepts a bare array or a single resume, and rejects files from a newer version.

## Accessibility

Keyboard-operable throughout (skip link, tabs with arrow keys, native `<dialog>` for the resumes dialog, Escape to close menus), visible focus, status never conveyed by colour alone, live regions for save status and toasts, reduced-motion respected, and reflow checked at 320px. The builder and all pages were checked with axe-core (WCAG 2.1 A/AA and best practices) with no violations.

## Known limits

- **Job match is keyword overlap**, from a built-in dictionary of about 230 skills plus the post's repeated terms. It is a prompt for what to look at, not a score from a real ATS.
- **PDF fonts.** The PDF uses Roboto, which covers Latin, Greek and Cyrillic and common punctuation and currency symbols. Characters outside that (Devanagari, CJK, emoji, symbols such as ✓) cannot be drawn; the builder warns where they appear instead of exporting blanks.
- **Preview versus PDF.** Both use the same document and design tokens, but text is measured by different engines, so a line can wrap differently and the page-count estimate is approximate.
- **Contact form** runs in demo mode (saved locally) until an endpoint is configured.
- Tested in Chromium. Other browsers are expected to work but were not part of the test runs.
- `npm audit` reports advisories that come from Nuxt 3's build toolchain (for example `tar` via nitropack's file tracing). They are not part of the code that runs in the browser or the server at runtime, and clearing them means moving to Nuxt 4.
