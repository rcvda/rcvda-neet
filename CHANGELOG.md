# Changelog — RCVDA NEET & Re-engagement

## 2027-01-02 — v0.1.15 — Boroughs panel no longer covers the charts on phones
On phones the boroughs panel now scrolls away with the page instead of staying fixed over the charts. Tablets and computers are unchanged. Same fix as rcvda-suspensions-exclusions v0.3.6.

## 2027-01-02 — v0.1.14 — Re-engagement provision locator map; glossary explanations stay on screen
New — re-engagement provision as a filterable locator map, alongside the existing choropleth panel. A `[rcvda_neet_provision_map]` shortcode renders the provision through the shared `[rcvda_locator]` component (rcvda-core): one marker per provider, coloured by its fixed DESIGN.md borough colour, filterable by borough and by provision type (NEET / at-risk / both), each provider's programmes listed in the popup, and the five boroughs outlined as the context layer. Fed by a new read-only REST route `GET /wp-json/rcvda-neet/v1/provision` that reshapes the `provision` node of neet-data.json into the locator feed, so the figures stay single-sourced on tees-valley-neet (no duplicated feed artifact). The bespoke SVG choropleth panel is unchanged. Provider-level markers reflect the held data (one campus coordinate + programme list per provider); learner/withdrawal data is not held — see Outstanding_Actions N3. (Outstanding_Actions N1.)

Fixed — glossary explanations stay inside the window on phones and near the right-hand edge, and open above the page's floating buttons. The need-and-provision table now fits phone screens, so the page no longer slides sideways. Same fixes as rcvda-suspensions-exclusions v0.3.5.

## 0.1.13
Structural disadvantage panel: dashed England lines for FSM-ever (28.0%) and persistent absence (18.1%), with pupil counts in the rollover. England figures now held to one decimal place, matching the boroughs. Source lines and charts now start at the same height across each row of panels, as on the suspensions dashboard.

## 0.1.12
By-sex panel wording corrected: males are more likely to be NEET or not known in four of the five authorities, and level in Stockton.

## 0.1.11
By-sex panel now lists female first and uses the DESIGN.md sex colours: female dark blue, male turquoise.

## 0.1.10
- 16–18 NEET headline reshaped: each borough bar now splits **known to be NEET** and **not known**, with the combined **NEET‑or‑not‑known** rate labelled on top as the comparable cross‑authority figure (TVCA slide‑5 basis).
- New panel — **16–17 NEET by SEND** (No SEN / SEN support / EHC plan, 2025; 2026 SEN‑support is suppressed for some authorities).
- New panel — **destinations after 16–19 study** (post‑18; DfE 16‑19 destination measures 2023/24), alongside the relabelled **Year 11 (KS4) destinations**, so the two transition points can't be confused.
- New panel — **18–24 economic activity** (ONS LFS/APS, table A06, year to June 2026): employment / unemployment / full‑time education, Tees Valley vs England.
- Historic NEET trend extended back to **2019**.
- All new figures carry their numerator and denominator per the WEB‑PLATFORM.md display rule; sourced from DfE participation & NEET 2026, DfE 16‑19 destination measures, and ONS APS.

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
