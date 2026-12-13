# RCVDA NEET & Re-engagement

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25157596.svg)](https://doi.org/10.5281/zenodo.25157596)

A WordPress plugin that renders RCVDA's **NEET & re-engagement** living dashboard for the five Tees
Valley authorities — 16–24 NEET, youth claimant demand and the re-engagement provision against it —
via the `[rcvda_neet]` shortcode. Built for the Building Our Futures site and the NEET Task Force.

- **KPI tiles** — headline 16–17 NEET+NK and 18–24 claimant measures, Tees Valley and per borough.
- **Ten inline-SVG charts** — NEET+NK rate and trend, by age, by sex, composite-risk scatter, 18–24
  claimant rate and count, KS4 destinations, structural disadvantage and overall absence.
- **Need choropleth** — a GSS-keyed choropleth of the 16–24 claimant rate (need), with the
  re-engagement **provision overlay** (providers as programme donuts, split NEET / at-risk / both,
  the linked ETC sites joined) and a **need-vs-provision** table.

No external JavaScript libraries — every chart and the map are hand-built SVG.

## Data

The dashboard reads its figures and boundaries from the public repo
[`rcvda/tees-valley-neet`](https://github.com/rcvda/tees-valley-neet) over the **jsDelivr CDN**
(`cdn.jsdelivr.net/gh/…`), falling back to the copy bundled in the plugin. New DfE
participation/NEET and ONS claimant releases are folded into that repo, so the dashboard stays current
with no change to the site. jsDelivr caches a branch for up to ~12h.

- **Need** — ONS Claimant Count via Nomis + ONS population (16–24 claimant rate).
- **NEET** — DfE participation & NEET (16–17) by local authority.
- **Schools context** — DfE KS4 destinations, FSM-ever, persistent and overall absence.
- **Provision** — provider programme counts from the FE+ deck (programme counts, not learner numbers).

## Colour

Borough identity colours come from rcvda-core's shared Tees Valley tokens (`--la-*`), so the scale is
consistent estate-wide and tracks dark mode. Non-identity series use the **UK Government Analysis
Function** accessible palette; the need choropleth uses a **single-hue Analysis-Function grey
sequential** on a fixed light map plate (sequential greys need a light ground, as on ONS/AF maps), so
it reads identically in light and dark mode.

## Install / update

Built as a Git-Updater-compatible plugin (Release Asset mode). Tag a version to publish a release zip:

```
git tag v0.1.0 && git push origin v0.1.0
```

Until Git Updater is wired up estate-wide, install by uploading `dist/rcvda-neet.zip`
(Plugins → Add New → Upload). The zip's single top-level folder is `rcvda-neet/` (zip-root rule).

Access to the dashboard is **gated at the page level** — place the shortcode on a Building Our Futures
page restricted to the NEET Task Force; the plugin itself is generic.

## Licence

Code: MIT. Data: see `rcvda/tees-valley-neet`; underlying DfE/ONS data under OGL v3.0.
