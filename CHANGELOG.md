# Changelog — RCVDA NEET & Re-engagement

## 0.1.4
- Section headers now carry an icon + rule (house band style).
- Borough key doubles as an **authority filter**: click a borough to focus every panel on it (others dim); "All five" clears.
- Clickable legend toggles on the grouped charts (hide/isolate a series).
- Glossary **panel** at the foot listing the dashboard's terms, plus a data‑source / licence footer.
- Charts now reflow on container resize (ResizeObserver).

## 0.1.1
- Masthead renders no title of its own by default (the WordPress page title stands alone); pass a `title` attribute to show a masthead heading.
- Lede runs full width.
- Each chart's source line links to its canonical DfE / ONS-Nomis release.

## 0.1.0
Initial release.

- `[rcvda_neet]` shortcode renders the Tees Valley NEET & re-engagement dashboard: KPI tiles, ten
  inline-SVG charts (NEET+NK rate and trend, by age, by sex, composite-risk scatter, 18–24 claimant
  rate and count, KS4 destinations, structural disadvantage, overall absence) and a GSS-keyed need
  choropleth with the provider provision overlay and a need-vs-provision table.
- Reads figures and boundaries live from `rcvda/tees-valley-neet` over the jsDelivr CDN, with a
  bundled fallback; `source="bundled"` for a self-contained render.
- Borough identity colours from rcvda-core tokens; UK Government Analysis Function palette for
  non-identity series; single-hue AF grey sequential for the need fill on a fixed light map plate.
- No external JavaScript libraries.
