# Webflow → Prismic migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Port the Woodland Webflow template into the Next.js + Prismic project as a content-managed one-pager, with every section as a Prismic slice and chrome (header/footer) driven by a `Settings` singleton.

**Architecture:** Reuse the original Webflow stylesheet (`webflow-export/css/...webflow.shared.b00d4adae.css`) for visual fidelity. Each visible section becomes a Prismic slice whose React component emits the exact Webflow HTML structure with the original class names. Header and Footer live in `app/layout.tsx`, fed by a `Settings` singleton. Animations are out of scope: accordion items render expanded, testimonial slider renders the first quote.

**Tech Stack:** Next.js 16 (App Router), React 19, Prismic (@prismicio/client v7, @prismicio/next v2, @prismicio/react v3), Tailwind v4 (only for non-Webflow utilities, optional), TypeScript.

**Reference HTML:** `webflow-export/index` — the source of truth for every section's DOM structure.

---

## Task 1: Vendor the Webflow stylesheet

**Files:**
- Create: `public/webflow/styles.css` (copy of the Webflow CSS)
- Create: `public/webflow/overrides.css` (manual overrides for the no-animation baseline)

- [ ] **Step 1: Copy the Webflow CSS into public/**

```bash
cp webflow-export/css/benjamins-trendy-site-4dc0f6.webflow.shared.b00d4adae.css public/webflow/styles.css
```

- [ ] **Step 2: Create the overrides stylesheet**

Webflow ships interactive components (accordion, slider, image reveal) hidden by default and revealed by JS. Since we are dropping the JS runtime, force them visible. Create `public/webflow/overrides.css`:

```css
/* Force accordion content open (services). The original JS toggles height. */
.accordion-content,
.accordion-content.first { display: block !important; height: auto !important; max-height: none !important; overflow: visible !important; opacity: 1 !important; }

/* Make sure animated reveals show without JS. */
.large-title,
.separator-line,
.stat,
.logo-wrapper,
.top-left-image,
.top-right-image,
.bottom-left-image,
.bottom-right-image,
.center-image,
.floating-image,
.inner-images-wrapper > *,
.left-overlay-block,
.right-overlay-block,
.project-thumbnail .image-overlay,
.accordion-trigger .expand-icon { visibility: visible !important; opacity: 1 !important; transform: none !important; }

/* Testimonials slider: render the first slide statically, hide chrome. */
.slider .w-slider-arrow-left,
.slider .w-slider-arrow-right,
.slider .w-slider-nav { display: none !important; }
.slider .w-slider-mask { overflow: visible !important; }
.slider .w-slide { width: 100% !important; transform: none !important; left: 0 !important; }
.slider .w-slide ~ .w-slide { display: none !important; }
```

- [ ] **Step 3: Verify both files exist**

```bash
ls -la public/webflow/
```

Expected: `styles.css` and `overrides.css` both present.

- [ ] **Step 4: Commit**

```bash
git add public/webflow/styles.css public/webflow/overrides.css
git commit -m "chore: vendor Webflow stylesheet + no-animation overrides"
```

---

## Task 2: Wire the Webflow stylesheet into the root layout and strip boilerplate

**Files:**
- Modify: `app/layout.tsx`
- Modify: `app/globals.css`
- Modify: `app/page.tsx` (replace boilerplate so `/` redirects to `/home`)

- [ ] **Step 1: Replace `app/layout.tsx` with the migration-ready layout**

```tsx
import type { Metadata } from "next";
import { PrismicPreview } from "@prismicio/next";
import { repositoryName } from "@/prismicio";
import "./globals.css";

export const metadata: Metadata = {
  title: "Woodland",
  description: "Architecture studio",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="/webflow/styles.css" />
        <link rel="stylesheet" href="/webflow/overrides.css" />
      </head>
      <body>
        {children}
        <PrismicPreview repositoryName={repositoryName} />
      </body>
    </html>
  );
}
```

Note: header and footer are added in Task 19 once the `Settings` type exists. Keep this minimal for now.

- [ ] **Step 2: Reduce `app/globals.css` to a minimal reset that does not conflict with Webflow**

The Tailwind preflight will fight the Webflow CSS (different default margins, box-sizing, etc.). Replace `app/globals.css` with:

```css
@import "tailwindcss";

/* Webflow CSS provides its own reset. Keep tailwind utilities available for our own components only. */
```

- [ ] **Step 3: Replace `app/page.tsx` with a redirect to `/home`**

```tsx
import { redirect } from "next/navigation";

export default function RootPage() {
  redirect("/home");
}
```

- [ ] **Step 4: Verify the dev server still boots and serves the layout**

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3001/
```

Expected: `307` or `308` (redirect to `/home`). `/home` itself will 404 until the page document is created in Task 20 — that is fine for now.

- [ ] **Step 5: Commit**

```bash
git add app/layout.tsx app/globals.css app/page.tsx
git commit -m "feat(layout): import Webflow CSS, redirect / to /home"
```

---

## Task 3: Rework the Hero slice model

**Files:**
- Modify (via CLI): `slices/Hero/model.json` (do **NOT** edit by hand)

The current Hero slice has `title`, `description`, `image`, `cta_link`. Woodland's hero is `title` + `background_image` + `foreground_image`. Remove the description/cta, replace image with the two image fields.

- [ ] **Step 1: Remove the unused fields**

```bash
npx prismic field remove description --from-slice hero
npx prismic field remove cta_link --from-slice hero
npx prismic field remove image --from-slice hero
```

- [ ] **Step 2: Add the new image fields**

```bash
npx prismic field add image background_image --to-slice hero --label "Background image"
npx prismic field add image foreground_image --to-slice hero --label "Foreground image"
```

- [ ] **Step 3: View the slice to confirm**

```bash
npx prismic slice view hero
```

Expected: shows `title` (rich-text), `background_image` (image), `foreground_image` (image). No `description`, no `cta_link`.

- [ ] **Step 4: Commit**

```bash
git add slices/Hero/model.json
git commit -m "feat(hero): switch to Woodland fields (title + bg + fg image)"
```

---

## Task 4: Create the About slice model

**Files:**
- Create (via CLI): `slices/About/model.json`

- [ ] **Step 1: Create the slice**

```bash
npx prismic slice create "About"
```

- [ ] **Step 2: Add the heading field**

```bash
npx prismic field add text heading --to-slice about --label "Heading"
```

- [ ] **Step 3: Add a repeatable group of columns**

```bash
npx prismic field add group columns --to-slice about --label "Columns"
npx prismic field add rich-text columns.text --to-slice about --label "Text" --allow paragraph,strong,em,hyperlink
```

- [ ] **Step 4: View to confirm**

```bash
npx prismic slice view about
```

Expected: `heading` text + group `columns` with one field `text`.

- [ ] **Step 5: Commit**

```bash
git add slices/About
git commit -m "feat(slice): add About slice model"
```

---

## Task 5: Create the Services slice model

**Files:**
- Create (via CLI): `slices/Services/model.json`

- [ ] **Step 1: Create the slice**

```bash
npx prismic slice create "Services"
```

- [ ] **Step 2: Add the heading and the items group**

```bash
npx prismic field add text heading --to-slice services --label "Heading"
npx prismic field add group items --to-slice services --label "Items"
npx prismic field add text items.number --to-slice services --label "Number"
npx prismic field add text items.name --to-slice services --label "Name"
npx prismic field add rich-text items.description --to-slice services --label "Description" --allow paragraph,strong,em
npx prismic field add text items.bullet_1 --to-slice services --label "Bullet 1"
npx prismic field add text items.bullet_2 --to-slice services --label "Bullet 2"
npx prismic field add text items.bullet_3 --to-slice services --label "Bullet 3"
npx prismic field add text items.bullet_4 --to-slice services --label "Bullet 4"
npx prismic field add image items.image --to-slice services --label "Image"
```

- [ ] **Step 3: View to confirm**

```bash
npx prismic slice view services
```

Expected: `heading` text + group `items` with `number`, `name`, `description`, `bullet_1..bullet_4`, `image`.

- [ ] **Step 4: Commit**

```bash
git add slices/Services
git commit -m "feat(slice): add Services slice model"
```

---

## Task 6: Create the Projects slice model

**Files:**
- Create (via CLI): `slices/Projects/model.json`

- [ ] **Step 1: Create the slice and fields**

```bash
npx prismic slice create "Projects"
npx prismic field add text heading --to-slice projects --label "Heading"
npx prismic field add group items --to-slice projects --label "Items"
npx prismic field add text items.name --to-slice projects --label "Name"
npx prismic field add text items.labels --to-slice projects --label "Labels (comma-separated)"
npx prismic field add rich-text items.description --to-slice projects --label "Description" --allow paragraph,strong,em
npx prismic field add image items.image --to-slice projects --label "Image"
npx prismic field add select items.align --to-slice projects --label "Alignment" --option left --option right --default-value left
```

- [ ] **Step 2: Verify and commit**

```bash
npx prismic slice view projects
git add slices/Projects
git commit -m "feat(slice): add Projects slice model"
```

---

## Task 7: Create the Stats slice model

```bash
npx prismic slice create "Stats"
npx prismic field add text heading --to-slice stats --label "Heading"
npx prismic field add group items --to-slice stats --label "Items"
npx prismic field add text items.value --to-slice stats --label "Value"
npx prismic field add text items.label --to-slice stats --label "Label"
npx prismic slice view stats
git add slices/Stats
git commit -m "feat(slice): add Stats slice model"
```

- [ ] Run the block above. Expected: slice `stats` with `heading` and `items.{value,label}`.

---

## Task 8: Create the FeaturedLogos slice model

```bash
npx prismic slice create "FeaturedLogos"
npx prismic field add text heading --to-slice featuredlogos --label "Heading"
npx prismic field add group logos --to-slice featuredlogos --label "Logos"
npx prismic field add image logos.image --to-slice featuredlogos --label "Image"
npx prismic slice view featuredlogos
git add slices/FeaturedLogos
git commit -m "feat(slice): add FeaturedLogos slice model"
```

- [ ] Run the block. Verify the slice id is `featuredlogos` (lowercased). If the CLI assigns a different id, use the id reported by `prismic slice list` everywhere below.

---

## Task 9: Create the Gallery slice model

```bash
npx prismic slice create "Gallery"
npx prismic field add text eyebrow --to-slice gallery --label "Eyebrow"
npx prismic field add text heading --to-slice gallery --label "Heading"
npx prismic field add group images --to-slice gallery --label "Images"
npx prismic field add image images.image --to-slice gallery --label "Image"
npx prismic slice view gallery
git add slices/Gallery
git commit -m "feat(slice): add Gallery slice model"
```

- [ ] Run the block. The first five items in `images` will be rendered at the five Webflow positions (top-left, center, top-right, bottom-left, bottom-right) in Task 16.

---

## Task 10: Create the Testimonials slice model

```bash
npx prismic slice create "Testimonials"
npx prismic field add text eyebrow --to-slice testimonials --label "Eyebrow"
npx prismic field add text heading --to-slice testimonials --label "Heading"
npx prismic field add group quotes --to-slice testimonials --label "Quotes"
npx prismic field add rich-text quotes.text --to-slice testimonials --label "Quote" --allow paragraph,strong,em
npx prismic slice view testimonials
git add slices/Testimonials
git commit -m "feat(slice): add Testimonials slice model"
```

- [ ] Run the block.

---

## Task 11: Create the ContactForm slice model

```bash
npx prismic slice create "ContactForm"
npx prismic field add text heading --to-slice contactform --label "Heading"
npx prismic field add rich-text description --to-slice contactform --label "Description" --allow paragraph,strong,em,hyperlink
npx prismic field add image image --to-slice contactform --label "Image"
npx prismic slice view contactform
git add slices/ContactForm
git commit -m "feat(slice): add ContactForm slice model"
```

- [ ] Run the block.

---

## Task 12: Connect every new slice to the Page type, push, regenerate types

**Files:**
- Modify (via CLI): `customtypes/page/index.json`
- Generated: `prismicio-types.d.ts`, `slices/index.ts`

- [ ] **Step 1: Connect every slice to the page type**

```bash
for s in about services projects stats featuredlogos gallery testimonials contactform; do
  npx prismic slice connect $s --to page
done
```

(If any slice id differs from the lowercased name, fix it in this loop — `prismic slice list` shows the real ids.)

- [ ] **Step 2: Push everything to Prismic and regenerate types**

```bash
npx prismic push --force
npx prismic gen types
```

Expected: "Pushed N type(s), M slice(s)." and `prismicio-types.d.ts` regenerated.

- [ ] **Step 3: Type-check**

```bash
npx tsc --noEmit
```

Expected: no errors (the existing Hero component still references old field names — we update it in Task 13, so if `tsc` errors on Hero's description/cta_link/image, that is expected. If so, defer the typecheck until Task 13 is done; otherwise pass.)

- [ ] **Step 4: Commit**

```bash
git add customtypes prismicio-types.d.ts slices/index.ts
git commit -m "feat: connect slices to page, push models, regenerate types"
```

---

## Task 13: Rewrite the Hero slice component

**Files:**
- Modify: `slices/Hero/index.tsx`

The Webflow markup for the hero:

```html
<section class="hero-section">
  <div class="hero-images-wrapper">
    <div class="hero-image-background" style="background-image:url(...)"></div>
    <div class="page-title">
      <div class="container">
        <h1 class="large-title">Woodland</h1>
      </div>
    </div>
    <div class="hero-image-foreground" style="background-image:url(...)"></div>
    <div class="animated-overlay-blocks">
      <div class="left-overlay-block"></div>
      <div class="right-overlay-block"></div>
    </div>
  </div>
</section>
```

- [ ] **Step 1: Replace `slices/Hero/index.tsx`**

```tsx
import { FC } from "react";
import { Content, asImageSrc } from "@prismicio/client";
import { PrismicRichText, SliceComponentProps } from "@prismicio/react";

export type HeroProps = SliceComponentProps<Content.HeroSlice>;

const Hero: FC<HeroProps> = ({ slice }) => {
  const bg = asImageSrc(slice.primary.background_image);
  const fg = asImageSrc(slice.primary.foreground_image);

  return (
    <section
      className="hero-section"
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
    >
      <div className="hero-images-wrapper">
        <div
          className="hero-image-background"
          style={bg ? { backgroundImage: `url(${bg})` } : undefined}
        />
        <div className="page-title">
          <div className="container">
            <PrismicRichText
              field={slice.primary.title}
              components={{
                heading1: ({ children }) => (
                  <h1 className="large-title">{children}</h1>
                ),
              }}
            />
          </div>
        </div>
        <div
          className="hero-image-foreground"
          style={fg ? { backgroundImage: `url(${fg})` } : undefined}
        />
        <div className="animated-overlay-blocks">
          <div className="left-overlay-block" />
          <div className="right-overlay-block" />
        </div>
      </div>
    </section>
  );
};

export default Hero;
```

- [ ] **Step 2: Type-check**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add slices/Hero/index.tsx
git commit -m "feat(hero): render Woodland hero markup"
```

---

## Task 14: Write the About, Services, Projects, Stats slice components

**Files:**
- Modify: `slices/About/index.tsx`
- Modify: `slices/Services/index.tsx`
- Modify: `slices/Projects/index.tsx`
- Modify: `slices/Stats/index.tsx`

- [ ] **Step 1: `slices/About/index.tsx`**

Webflow markup:

```html
<section class="section top-padding-0px">
  <div class="w-layout-blockcontainer container w-container">
    <div id="about-section" class="w-layout-grid _2x1-grid">
      <h2>About</h2>
      <div class="about-blocks-wrapper">
        <div class="about-block"><p>...</p></div>
        <div class="about-block"><p>...</p></div>
      </div>
    </div>
  </div>
</section>
```

```tsx
import { FC } from "react";
import { Content } from "@prismicio/client";
import { PrismicRichText, SliceComponentProps } from "@prismicio/react";

export type AboutProps = SliceComponentProps<Content.AboutSlice>;

const About: FC<AboutProps> = ({ slice }) => (
  <section
    className="section top-padding-0px"
    data-slice-type={slice.slice_type}
    data-slice-variation={slice.variation}
  >
    <div className="w-layout-blockcontainer container w-container">
      <div id="about-section" className="w-layout-grid _2x1-grid">
        <h2>{slice.primary.heading}</h2>
        <div className="about-blocks-wrapper">
          {slice.primary.columns.map((col, i) => (
            <div className="about-block" key={i}>
              <PrismicRichText field={col.text} />
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default About;
```

- [ ] **Step 2: `slices/Services/index.tsx`**

```tsx
import { FC } from "react";
import { Content } from "@prismicio/client";
import { PrismicNextImage } from "@prismicio/next";
import { PrismicRichText, SliceComponentProps } from "@prismicio/react";

export type ServicesProps = SliceComponentProps<Content.ServicesSlice>;

const PLUS_ICON = (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M20 11.4286H11.4286V20H8.57143V11.4286H0V8.57143H8.57143V0H11.4286V8.57143H20V11.4286Z" fill="currentColor" />
  </svg>
);

const Services: FC<ServicesProps> = ({ slice }) => (
  <section
    className="section"
    data-slice-type={slice.slice_type}
    data-slice-variation={slice.variation}
  >
    <div className="w-layout-blockcontainer container w-container">
      <div id="services-section" className="w-layout-grid _2x1-grid">
        <h2>{slice.primary.heading}</h2>
        <div className="services-list">
          <div className="separator-line" />
          {slice.primary.items.map((item, i) => {
            const bullets = [item.bullet_1, item.bullet_2, item.bullet_3, item.bullet_4].filter(Boolean);
            return (
              <div key={i}>
                <div className="w-layout-grid single-service-grid">
                  <div className="number">{item.number}</div>
                  <div className="accordion-item-wrapper">
                    <a href="#" className="accordion-trigger w-inline-block">
                      <div className="w-layout-hflex service-content-wrapper">
                        <h3>{item.name}</h3>
                      </div>
                      <div className="open-close-box">
                        <div className="expand-icon w-embed">{PLUS_ICON}</div>
                      </div>
                    </a>
                    <div className={i === 0 ? "accordion-content first" : "accordion-content"}>
                      <div className="w-layout-grid accordion-grid-wrapper">
                        <div className="div-block-71">
                          <div className="accordion-content-text">
                            <PrismicRichText field={item.description} />
                          </div>
                          <div>
                            {bullets.map((b, j) => (
                              <div className="service-bullet-point" key={j}>
                                <div className="bullet-indicator" />
                                <p>{b}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                        <PrismicNextImage field={item.image} className="animated-grid-image" />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="separator-line" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  </section>
);

export default Services;
```

- [ ] **Step 3: `slices/Projects/index.tsx`**

```tsx
import { FC } from "react";
import { Content } from "@prismicio/client";
import { PrismicNextImage } from "@prismicio/next";
import { PrismicRichText, SliceComponentProps } from "@prismicio/react";

export type ProjectsProps = SliceComponentProps<Content.ProjectsSlice>;

const Projects: FC<ProjectsProps> = ({ slice }) => (
  <section
    className="section"
    data-slice-type={slice.slice_type}
    data-slice-variation={slice.variation}
  >
    <div id="projects-section" className="w-layout-blockcontainer container w-container">
      <h2 className="bottom-margin-medium">{slice.primary.heading}</h2>
      <div className="project-thumbnails-wrapper">
        {slice.primary.items.map((item, i) => {
          const labels = (item.labels ?? "").split(",").map((s) => s.trim()).filter(Boolean);
          const rightAligned = item.align === "right";
          return (
            <div className={rightAligned ? "project-thumbnail right-aligned" : "project-thumbnail"} key={i}>
              <div className="floating-image-wrapper">
                <PrismicNextImage field={item.image} className="floating-image" />
                <div className={rightAligned ? "image-overlay reverse-direction" : "image-overlay"} />
              </div>
              <div className={rightAligned ? "project-content-box left-aligned" : "project-content-box"}>
                <div className="project-description">
                  <h3>{item.name}</h3>
                  <div className="w-layout-hflex flex-block-2 bottom-margin-15px">
                    {labels.map((label, j) => (
                      <div key={j} className="project-label">{label}</div>
                    ))}
                  </div>
                  <PrismicRichText field={item.description} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  </section>
);

export default Projects;
```

- [ ] **Step 4: `slices/Stats/index.tsx`**

```tsx
import { FC } from "react";
import { Content } from "@prismicio/client";
import { SliceComponentProps } from "@prismicio/react";

export type StatsProps = SliceComponentProps<Content.StatsSlice>;

const Stats: FC<StatsProps> = ({ slice }) => (
  <section
    className="section"
    data-slice-type={slice.slice_type}
    data-slice-variation={slice.variation}
  >
    <div className="w-layout-blockcontainer container w-container">
      <h2 className="uppercase-small-heading">{slice.primary.heading}</h2>
      <div className="w-layout-hflex stats-block">
        {slice.primary.items.map((item, i) => (
          <div className="stat-wrapper" key={i}>
            <div className="stat">{item.value}</div>
            <div className="grey-text">{item.label}</div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default Stats;
```

- [ ] **Step 5: Type-check and commit**

```bash
npx tsc --noEmit
git add slices/About slices/Services slices/Projects slices/Stats
git commit -m "feat(slices): About, Services, Projects, Stats components"
```

Expected: no type errors.

---

## Task 15: Write the FeaturedLogos slice component

**Files:**
- Modify: `slices/FeaturedLogos/index.tsx`

- [ ] **Step 1: Write the component**

```tsx
import { FC } from "react";
import { Content } from "@prismicio/client";
import { PrismicNextImage } from "@prismicio/next";
import { SliceComponentProps } from "@prismicio/react";

export type FeaturedLogosProps = SliceComponentProps<Content.FeaturedlogosSlice>;

const FeaturedLogos: FC<FeaturedLogosProps> = ({ slice }) => (
  <section
    className="section"
    data-slice-type={slice.slice_type}
    data-slice-variation={slice.variation}
  >
    <div className="w-layout-blockcontainer container w-container">
      <div className="div-block">
        <h2 className="uppercase-small-heading">{slice.primary.heading}</h2>
        <div className="w-layout-grid logos-wrapper">
          {slice.primary.logos.map((logo, i) => (
            <div className="logo-wrapper" key={i}>
              <PrismicNextImage field={logo.image} />
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default FeaturedLogos;
```

Note: the generated TS type name is `FeaturedlogosSlice` (Prismic generates a single capital from the slice id `featuredlogos`). If `npx prismic gen types` produces a different name, use whatever appears in `prismicio-types.d.ts`.

- [ ] **Step 2: Type-check and commit**

```bash
npx tsc --noEmit
git add slices/FeaturedLogos
git commit -m "feat(slice): FeaturedLogos component"
```

---

## Task 16: Write the Gallery slice component

**Files:**
- Modify: `slices/Gallery/index.tsx`

The Webflow gallery uses five positional classes for five fixed images. We render the group's first five items at those positions.

- [ ] **Step 1: Write the component**

```tsx
import { FC } from "react";
import { Content } from "@prismicio/client";
import { PrismicNextImage } from "@prismicio/next";
import { SliceComponentProps } from "@prismicio/react";

export type GalleryProps = SliceComponentProps<Content.GallerySlice>;

const POSITION_CLASSES = [
  "top-left-image",
  "center-image",
  "top-right-image",
  "bottom-left-image",
  "bottom-right-image",
] as const;

const Gallery: FC<GalleryProps> = ({ slice }) => (
  <section
    className="section bottom-padding-200px"
    data-slice-type={slice.slice_type}
    data-slice-variation={slice.variation}
  >
    <div id="gallery-section" className="w-layout-blockcontainer container w-container">
      <div className="div-block-72">
        <h2 className="uppercase-small-heading bottom-margin-small">{slice.primary.eyebrow}</h2>
        <h2 className="uppercase-large-heading">{slice.primary.heading}</h2>
      </div>
      <div className="images-wrapper">
        <div className="inner-images-wrapper">
          {POSITION_CLASSES.map((cls, i) => {
            const item = slice.primary.images[i];
            if (!item?.image?.url) return null;
            return (
              <a key={cls} href="#" className={`${cls} w-inline-block`}>
                <PrismicNextImage field={item.image} className="gallery-image" />
              </a>
            );
          })}
        </div>
      </div>
    </div>
  </section>
);

export default Gallery;
```

- [ ] **Step 2: Type-check and commit**

```bash
npx tsc --noEmit
git add slices/Gallery
git commit -m "feat(slice): Gallery component (5 positional images)"
```

---

## Task 17: Write the Testimonials slice component

**Files:**
- Modify: `slices/Testimonials/index.tsx`

Static baseline: render the first quote as the visible slide. Other quotes are present in the DOM (so the editor can author them) but hidden by `overrides.css`.

- [ ] **Step 1: Write the component**

```tsx
import { FC } from "react";
import { Content } from "@prismicio/client";
import { PrismicRichText, SliceComponentProps } from "@prismicio/react";

export type TestimonialsProps = SliceComponentProps<Content.TestimonialsSlice>;

const Testimonials: FC<TestimonialsProps> = ({ slice }) => (
  <section
    className="section black-bg"
    data-slice-type={slice.slice_type}
    data-slice-variation={slice.variation}
  >
    <div className="w-layout-blockcontainer container w-container">
      <div className="w-layout-vflex flex-block-3">
        <div id="reviews-section" className="div-block-75">
          <div className="center-aligned-heading">
            <h2 className="uppercase-small-heading bottom-margin-small white-text">{slice.primary.eyebrow}</h2>
            <h2 className="white-text">{slice.primary.heading}</h2>
          </div>
          <div className="slider w-slider">
            <div className="w-slider-mask">
              {slice.primary.quotes.map((q, i) => (
                <div className="w-slide" key={i}>
                  <div className="testimonial-text">
                    <PrismicRichText field={q.text} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default Testimonials;
```

- [ ] **Step 2: Type-check and commit**

```bash
npx tsc --noEmit
git add slices/Testimonials
git commit -m "feat(slice): Testimonials component (static first quote)"
```

---

## Task 18: Write the ContactForm slice component

**Files:**
- Modify: `slices/ContactForm/index.tsx`

The form is static markup — submission handling is out of scope.

- [ ] **Step 1: Write the component**

```tsx
import { FC } from "react";
import { Content } from "@prismicio/client";
import { PrismicNextImage } from "@prismicio/next";
import { PrismicRichText, SliceComponentProps } from "@prismicio/react";

export type ContactFormProps = SliceComponentProps<Content.ContactformSlice>;

const ContactForm: FC<ContactFormProps> = ({ slice }) => (
  <section
    className="footer-section"
    data-slice-type={slice.slice_type}
    data-slice-variation={slice.variation}
  >
    <div className="w-layout-blockcontainer container w-container">
      <div id="contact-section" className="w-layout-hflex work-with-us-block">
        <div className="form-block-3">
          <h2 className="bottom-margin-20px">{slice.primary.heading}</h2>
          <div className="grey-text bottom-margin-60px">
            <PrismicRichText field={slice.primary.description} />
          </div>
          <div className="w-form">
            <form name="Contact-Form" method="get">
              <div className="form-field-wrapper">
                <label htmlFor="Name" className="form-label-2">Your full name</label>
                <input className="form-field w-input" maxLength={256} name="Name" type="text" id="Name" />
              </div>
              <div className="form-field-wrapper">
                <label htmlFor="Email" className="form-label-2">Your email address</label>
                <input className="form-field w-input" maxLength={256} name="Email" type="email" id="Email" required />
              </div>
              <div className="form-field-wrapper">
                <label htmlFor="Message" className="form-label-2">A little bit about your project</label>
                <textarea id="Message" name="Message" maxLength={5000} className="form-field w-input" />
              </div>
              <input type="submit" className="primary-button w-button" value="Submit" />
            </form>
          </div>
        </div>
        <div className="floating-image-wrapper contact-section">
          <PrismicNextImage field={slice.primary.image} className="floating-image" />
          <div className="image-overlay" />
        </div>
      </div>
    </div>
  </section>
);

export default ContactForm;
```

- [ ] **Step 2: Type-check and commit**

```bash
npx tsc --noEmit
git add slices/ContactForm
git commit -m "feat(slice): ContactForm component (static form)"
```

---

## Task 19: Create the Settings singleton type, push, generate types, build Header/Footer, wire into layout

**Files:**
- Create (via CLI): `customtypes/settings/index.json`
- Create: `components/Header.tsx`
- Create: `components/Footer.tsx`
- Modify: `app/layout.tsx`

- [ ] **Step 1: Create the Settings type as a singleton**

```bash
npx prismic type create "Settings" --single
```

- [ ] **Step 2: Add all settings fields**

```bash
npx prismic field add image logo --to-type settings --label "Logo"

npx prismic field add group nav_links --to-type settings --label "Nav links"
npx prismic field add text nav_links.label --to-type settings --label "Label"
npx prismic field add link nav_links.link --to-type settings --label "Link"

npx prismic field add group footer_quick_links --to-type settings --label "Footer: Quick Links"
npx prismic field add text footer_quick_links.label --to-type settings --label "Label"
npx prismic field add link footer_quick_links.link --to-type settings --label "Link"

npx prismic field add group footer_resources_links --to-type settings --label "Footer: Resources"
npx prismic field add text footer_resources_links.label --to-type settings --label "Label"
npx prismic field add link footer_resources_links.link --to-type settings --label "Link"

npx prismic field add group footer_contact_links --to-type settings --label "Footer: Contact"
npx prismic field add text footer_contact_links.label --to-type settings --label "Label"
npx prismic field add link footer_contact_links.link --to-type settings --label "Link"

npx prismic field add text newsletter_heading --to-type settings --label "Newsletter heading"

npx prismic field add group legal_links --to-type settings --label "Legal links"
npx prismic field add text legal_links.label --to-type settings --label "Label"
npx prismic field add link legal_links.link --to-type settings --label "Link"

npx prismic field add rich-text credit_text --to-type settings --label "Credit text" --allow paragraph,strong,em,hyperlink --single
```

- [ ] **Step 3: Push and regenerate types**

```bash
npx prismic push --force
npx prismic gen types
```

- [ ] **Step 4: Create `components/Header.tsx`**

```tsx
import { FC } from "react";
import { Content } from "@prismicio/client";
import { PrismicNextImage, PrismicNextLink } from "@prismicio/next";

export const Header: FC<{ settings: Content.SettingsDocument }> = ({ settings }) => (
  <div className="navbar-logo-left">
    <div role="banner" className="navbar-logo-left-container w-nav">
      <div className="container">
        <div className="navbar-wrapper">
          <a href="#" className="navbar-brand w-nav-brand">
            <PrismicNextImage field={settings.data.logo} alt="" />
          </a>
          <nav role="navigation" className="nav-menu-wrapper w-nav-menu">
            <ul role="list" className="nav-menu-two w-list-unstyled">
              {settings.data.nav_links.map((item, i) => (
                <li key={i}>
                  <PrismicNextLink field={item.link} className="nav-link">
                    {item.label}
                  </PrismicNextLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="menu-button w-nav-button">
            <div className="w-icon-nav-menu" />
          </div>
        </div>
      </div>
    </div>
  </div>
);
```

- [ ] **Step 5: Create `components/Footer.tsx`**

```tsx
import { FC } from "react";
import { Content, KeyTextField, LinkField } from "@prismicio/client";
import { PrismicNextLink } from "@prismicio/next";
import { PrismicRichText } from "@prismicio/react";

type LinkItem = { label: KeyTextField; link: LinkField };

const LinkColumn: FC<{ heading: string; items: readonly LinkItem[] }> = ({ heading, items }) => (
  <div>
    <h3 className="bottom-margin-small">{heading}</h3>
    {items.map((item, i) => (
      <PrismicNextLink key={i} field={item.link} className="footer-link">
        {item.label}
      </PrismicNextLink>
    ))}
  </div>
);

export const Footer: FC<{ settings: Content.SettingsDocument }> = ({ settings }) => (
  <div className="w-layout-blockcontainer container w-container">
    <div className="w-layout-grid footer-grid-top">
      <LinkColumn heading="Quick Links" items={settings.data.footer_quick_links} />
      <LinkColumn heading="Resources" items={settings.data.footer_resources_links} />
      <LinkColumn heading="Contact" items={settings.data.footer_contact_links} />
      <div className="newsletter-form-wrapper">
        <h3 className="bottom-margin-small">{settings.data.newsletter_heading}</h3>
        <div className="form-block">
          <div className="w-form">
            <form name="Newsletter-Form" method="get">
              <div className="form-field-wrapper">
                <label htmlFor="newsletter-email" className="form-label">Your email address</label>
                <input className="form-field w-input" maxLength={256} name="Email" type="email" id="newsletter-email" required />
              </div>
              <input type="submit" className="primary-button w-button" value="Submit" />
            </form>
          </div>
        </div>
      </div>
    </div>
    <div className="footer-grid-bottom">
      <div className="dark-footer-links-wrapper">
        {settings.data.legal_links.map((item, i) => (
          <PrismicNextLink key={i} field={item.link} className="footer-link">
            {item.label}
          </PrismicNextLink>
        ))}
      </div>
      <div className="dark-footer-links-wrapper">
        <PrismicRichText field={settings.data.credit_text} />
      </div>
    </div>
  </div>
);
```

- [ ] **Step 6: Update `app/layout.tsx` to fetch Settings and render Header + Footer**

```tsx
import type { Metadata } from "next";
import { PrismicPreview } from "@prismicio/next";
import { createClient, repositoryName } from "@/prismicio";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import "./globals.css";

export const metadata: Metadata = {
  title: "Woodland",
  description: "Architecture studio",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const client = createClient();
  // Settings document may not exist on first dev run, before content is seeded.
  const settings = await client.getSingle("settings").catch(() => null);

  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="/webflow/styles.css" />
        <link rel="stylesheet" href="/webflow/overrides.css" />
      </head>
      <body>
        {settings && <Header settings={settings} />}
        {children}
        {settings && <Footer settings={settings} />}
        <PrismicPreview repositoryName={repositoryName} />
      </body>
    </html>
  );
}
```

- [ ] **Step 7: Type-check and commit**

```bash
npx tsc --noEmit
git add customtypes prismicio-types.d.ts components app/layout.tsx
git commit -m "feat: Settings singleton + Header/Footer wired into layout"
```

Expected: no type errors. (If `tsc` complains because there is no `settings` document yet at runtime, that is a runtime error, not a type error — type-check should still pass.)

---

## Task 20: Seed Prismic with content (manual, human-in-the-loop)

This task happens in the Prismic Page Builder, not the CLI. The implementer must guide the user through it.

- [ ] **Step 1: Open `https://webflow.prismic.io` and create the Settings document**

In the Prismic Page Builder:
1. Click **+ Create new** → **Settings**. (The singleton can only be created once.)
2. Upload the logo (`webflow-export` references `wp-logo.svg` at `cdn.prod.website-files.com/.../6a0e02e66235754f6d404aee_wp-logo.svg` — download it and upload, or use the CDN URL via "Add by URL" if the Prismic image field supports it).
3. Fill in nav_links: About / Services / Projects / Gallery / Reviews / Contact, each linking to `#about-section`, `#services-section`, etc.
4. Footer quick links (same hash anchors), resources (Style guide, Licenses, Changelog → `#`), contact (`hi@woodland.com` → mailto, Twitter → x.com, LinkedIn → linkedin.com).
5. Newsletter heading: "Newsletter".
6. Legal links: Privacy Policy, Cookie Policy (→ webflow.com).
7. Credit text: "Created by Zoya Aqib · Powered by Webflow" (rich-text).
8. **Save** + **Publish**.

- [ ] **Step 2: Create the `home` page document**

1. Click **+ Create new** → **Page**.
2. Set the UID to `home`.
3. Title field: type `Woodland` (becomes the SEO title).
4. In the slice zone, add slices in this order: Hero → About → Services → Projects → Stats → FeaturedLogos → Gallery → Testimonials → ContactForm. For each, fill content matching the Webflow original (copy/paste from `webflow-export/index` — text is in plain HTML, images are on `cdn.prod.website-files.com`).
5. Hero: title `Woodland`, upload `Modern White Building (1).jpeg` (or another building photo) for both background_image and foreground_image (the Webflow CSS layers them with offsets).
6. About: heading `About`, two columns with the Lorem text from the original.
7. Services: heading `services`, four items (01–04) with names Architecture / Interior Design / Layout Planning / Project Management, descriptions and four bullets each, and the four `service-*-img.webp` images.
8. Projects: heading `projects`, three items — Coastal Villa (left), The Willow Loft (right), Sunshine Retreat (left). Labels: `Aspen, Residential, 2024`.
9. Stats: heading `by the numbers`, three items: `316+` / `projects completed`, `740+` / `satisfied customers`, `215+` / `YTD transactions`.
10. FeaturedLogos: heading `as featured in`, three logos (`logo-1.svg`, `logo-2.svg`, `logo-3.svg`).
11. Gallery: eyebrow `as featured in`, heading `gallery`, five images in order TL / center / TR / BL / BR.
12. Testimonials: eyebrow `hear our client`, heading `reviews`, three identical-ish testimonial quotes from the original.
13. ContactForm: heading `Partner with us`, description matching original, image (`Modern White Building (1).jpeg` or similar).
14. **Save** + **Publish**.

- [ ] **Step 3: Visit `http://localhost:3001/home`**

Expected: the rendered page resembles the Webflow original visually. Some differences are expected (no animations, mobile menu does not toggle, accordion items all show expanded, only the first testimonial is visible). Compare against `webflow-export/index` opened in a browser to spot regressions.

- [ ] **Step 4: No commit (content lives in Prismic, not git).**

---

## Task 21: Build verification

**Files:** none modified.

- [ ] **Step 1: Type-check**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 2: Production build**

```bash
npm run build
```

Expected: build succeeds and produces a static page for `/home` (since `generateStaticParams` enumerates all page docs).

- [ ] **Step 3: Verify dev server renders `/home`**

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3001/home
```

Expected: `200`.

- [ ] **Step 4: Open the live page in a browser and compare against `webflow-export/index`**

Both should render the same sections in the same order with the same Webflow CSS. Document any visual regressions in a follow-up issue but do not block on them — animations and form submission are explicit out-of-scope items.

- [ ] **Step 5: Final commit (capture any lingering changes)**

```bash
git status
# if anything left to commit (e.g. updated prismicio-types.d.ts after re-gen):
git add -A
git commit -m "chore: post-migration cleanup"
```

---

## Out-of-scope follow-ups (do NOT attempt in this plan)

- Accordion open/close behaviour (Services slice)
- Testimonials slider rotation
- Mobile nav menu toggle
- Form submission for contact and newsletter
- GSAP/ScrollTrigger reveal animations
- Re-uploading images from `cdn.prod.website-files.com` into Prismic Asset library
- Tailwind rewrite of Webflow CSS

Each is a follow-up issue once the static port is in place.
