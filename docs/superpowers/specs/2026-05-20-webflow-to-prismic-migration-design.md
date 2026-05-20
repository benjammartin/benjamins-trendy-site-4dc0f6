# Webflow → Prismic migration design

Migrate the Woodland architecture template (Webflow export in `webflow-export/`) into the Next.js + Prismic project, with every content section editable through Prismic slices.

## Decisions

- **Scope**: full Prismic slice coverage for every visible content section.
- **Styling**: import the original Webflow stylesheet as-is (`webflow-export/css/...webflow.shared.b00d4adae.css`). Components keep the original Webflow class names so the visual matches pixel-for-pixel.
- **Animations**: out of scope for this migration. Drop GSAP, ScrollTrigger, SplitText, jQuery, and the Webflow runtime scripts. Static HTML+CSS only. Interactive widgets ship in a non-animated baseline state: services accordion renders all items expanded; testimonials render the first quote only (no slider, no rotation); mobile nav is not yet wired (the burger button renders but does not toggle a menu). These behaviours are explicit follow-ups, not bugs.
- **Settings model**: site chrome (navbar, footer) lives in a Prismic singleton `Settings` type. The Next.js root layout fetches `Settings` once and renders the header and footer around `{children}`.
- **Routing**: existing `/[uid]` route handles all pages. A single `home` page document hosts the full Woodland one-pager.

## Architecture

```
app/
  layout.tsx                  imports webflow CSS, fetches Settings, renders Header + {children} + Footer + PrismicPreview
  [uid]/page.tsx              fetches "page" by uid, renders <SliceZone/>
  api/preview, api/exit-preview, api/revalidate   (existing)
components/
  Header.tsx                  consumes Settings.nav_links + Settings.logo
  Footer.tsx                  consumes Settings.footer_*_links, newsletter_heading, legal_links, credit_text
slices/
  Hero/                       title, background_image, foreground_image
  About/                      heading, columns(group: text)
  Services/                   heading, items(group: number, name, description, bullet_1..4, image)
  Projects/                   heading, items(group: name, labels, description, image, align)
  Stats/                      heading, items(group: value, label)
  FeaturedLogos/              heading, logos(group: image)
  Gallery/                    eyebrow, heading, images(group: image)
  Testimonials/               eyebrow, heading, quotes(group: text)
  ContactForm/                heading, description, image
public/
  webflow/                    webflow CSS + any local images we need to keep
```

## Content model

### Page type
Unchanged from current state: `uid`, `title` (rich-text h1), slice zone, SEO/Metadata tab.

### Settings type (singleton, new)
- `logo` (image)
- `nav_links` (group): `label` text, `link` link
- `footer_quick_links` (group): `label` text, `link` link
- `footer_resources_links` (group): `label` text, `link` link
- `footer_contact_links` (group): `label` text, `link` link
- `newsletter_heading` (text)
- `legal_links` (group): `label` text, `link` link
- `credit_text` (rich-text, single paragraph allowed)

### Slices

| Slice | Repeatable fields | Static fields |
|---|---|---|
| Hero | — | `title` rich-text h1 single, `background_image`, `foreground_image` |
| About | `columns` (text rich-text paragraph/strong/em) | `heading` text |
| Services | `items` (`number` text, `name` text, `description` rich-text, `bullet_1` text, `bullet_2` text, `bullet_3` text, `bullet_4` text, `image` image) | `heading` text |
| Projects | `items` (`name` text, `labels` text, `description` rich-text, `image` image, `align` select left/right) | `heading` text |
| Stats | `items` (`value` text, `label` text) | `heading` text |
| FeaturedLogos | `logos` (`image` image) | `heading` text |
| Gallery | `images` (`image` image) | `eyebrow` text, `heading` text |
| Testimonials | `quotes` (`text` rich-text) | `eyebrow` text, `heading` text |
| ContactForm | — | `heading` text, `description` rich-text, `image` image |

Note: Prismic groups support only one nesting level. Service bullets are flattened to `bullet_1..bullet_4` because the template has at most 4 bullets per service. Project labels are stored as a single text field with comma-separated values, split client-side at render time.

## Data flow

1. `app/layout.tsx` (server component) calls `createClient().getSingle("settings")`. Passes `settings.data` to `<Header>` and `<Footer>`.
2. `app/[uid]/page.tsx` calls `getByUID("page", uid)` and renders `<SliceZone slices={page.data.slices} components={components}/>`.
3. Each slice component reads `slice.primary.*` (static fields) and `slice.primary.<group>` (repeatable items, now first-class in the model).
4. Images use `<PrismicNextImage>`, links use `<PrismicNextLink>`, rich text uses `<PrismicRichText>`.

## CSS strategy

- Copy `webflow-export/css/benjamins-trendy-site-4dc0f6.webflow.shared.b00d4adae.css` into `public/webflow/styles.css`.
- Import it once in `app/layout.tsx` via `<link rel="stylesheet" href="/webflow/styles.css" />` in the `<head>` (avoids Next.js CSS module processing for a vendored stylesheet).
- Remove the `<style>` block from the original `<head>` that hides elements until JS animations init (`visibility: hidden !important`) — we are skipping JS animations so those elements must stay visible.
- Keep `data-wf-page` and `data-wf-site` attributes off the `<html>` tag: not needed without Webflow runtime.

## Component boundaries

Each slice component is self-contained, receives only its `slice` prop, and renders its own `<section>` with the original Webflow class names. Header and Footer each take their respective `Settings` data shape — they don't know how slices render. The page route doesn't know about Settings. Layout doesn't know about slice contents.

## Out of scope (explicit)

- Animations (GSAP, ScrollTrigger, SplitText, accordion open/close, testimonials slider auto-rotate, mobile nav toggle).
- Form submission handling (contact form, newsletter): rendered as static HTML, no backend wiring.
- Image optimization for `cdn.prod.website-files.com` URLs: in the seeded content we'll either use the CDN URLs directly or re-upload to Prismic. Decided per-asset during seeding.
- The "Created by Zoya / Powered by Webflow" promo popups at the bottom of the page (page-popups-wrapper) are dropped.
- Multilingual.

## Verification

- `npm run build` succeeds.
- Local dev server at `:3001` renders `/home` matching the Webflow visual within reasonable tolerance (Webflow CSS preserved, fonts/icons preserved).
- Each slice can be edited in Prismic Page Builder and its changes appear in preview.
- TypeScript types regenerated and `tsc --noEmit` passes.
