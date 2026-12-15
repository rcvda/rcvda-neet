# Changelog — RCVDA NEET & Re-engagement

## 0.1.9
- **Schools panels rebound to published sources with numerator + denominator** per the WEB-PLATFORM.md display rule (completing the item deferred in 0.1.8): KS4 destinations (state-funded mainstream, LA cohort, 2023/24), FSM-ever (FSM6) and persistent absence (school census / pupil absence 2024/25), and the overall-absence-by-year trend (sessions missed of sessions possible). Every schools bar, cluster and line dot now shows its count of its base.
- England comparators corrected to the published figures (FSM6 28%, persistent absence 18%, FE 36%); KS4 panel source year corrected to 2023/24.

## 0.1.8
- Tees Valley whole-area figures across the comparison charts + provision table (navy): population-weighted rate on the NEET/claimant rate bars and age/sex clusters; an average line on the youth claimant trend; a total row on the need-vs-provision table.
- Borough key "all" chip relabelled **Tees Valley**; "Stockton" shortened on axes.
- **Every percentage now carries its published numerator and denominator** (KPIs, tooltips, map, table) per the WEB-PLATFORM.md display rule; denominators (age/sex cohorts, NEET back-series, 18-24 & 16-24 population) added to the data repo; Tees Valley figures are Σnum/Σden, back-out removed.
- Chart titles carry **Current / Historic** framing; footer notes each source's refresh cadence. Schools panels unchanged pending source rebind.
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
