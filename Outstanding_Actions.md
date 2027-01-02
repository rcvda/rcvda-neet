# RCVDA NEET & Re-engagement — Outstanding Actions

Plugin-level tracker for `rcvda-neet` (per the Web Platform split convention: plugin items live in the
plugin's own repo, not the platform-wide tracker). Numbers are local to this file (**N** prefix).

**Last updated:** 11 December 2026 — initial release (0.1.0); N1 logged.

## N1. Locator-style re-engagement provision map — DONE

**Status:** DONE — v0.1.14 (30 Dec 2026). Built against the shared `[rcvda_locator]` component.

Decisions taken (Peter, 30 Dec 2026): build now; the locator map sits **alongside** the charts (the bespoke SVG choropleth panel is retained, not replaced); markers are **provider-level** — the provision data holds one campus coordinate and a programme list per provider, so point-level (per delivery site) is not buildable without the college data that is N3's blocked ask. Delivered as a `[rcvda_neet_provision_map]` shortcode (thin wrapper over `[rcvda_locator]`) fed by a new read-only REST route `GET /wp-json/rcvda-neet/v1/provision` that reshapes the `provision` node of neet-data.json into the `{facets,points,credit}` contract — single-sourced, no duplicated feed artifact. Markers coloured by the fixed DESIGN.md borough colour (consumed from rcvda-core `rcvda_borough_scale()`), filterable by borough and by provision type (NEET / at-risk / both, multi-value), programmes in the popup, the five boroughs outlined as context. Add to the dashboard page alongside `[rcvda_neet]`.

**Follow-up not folded in (Peter to decide):** N1 as scoped mentioned a *shaded* 16–24 claimant-need context layer under the markers. That would mean extending the rcvda-core `[rcvda_locator]` to accept a data-driven boundary fill (a choropleth layer), which affects every locator embed — not changed unprompted. Instead the borough-outline backdrop is used, and the retained choropleth panel beside the map still carries the need shading. If the locator itself should carry a need gradient, that is an rcvda-core enhancement to scope separately.

The 0.1.0 dashboard renders the provision as one bespoke SVG choropleth panel (need fill + provider
programme donuts + need-vs-provision table). The alternative discussed was a **house `[rcvda_locator]`
locator-style map** — the same interactive, feed-driven Leaflet marker+list component the cycle,
parking and food maps use: providers/programmes as filterable markers (NEET / at-risk / both, by
borough or provider), a list beside, with the 16–24 claimant need as a shaded context layer.

Decision (Peter, 11 Dec 2026): **ship the choropleth dashboard model now; hold the locator-style map
as an outstanding action.** Not dropped — a future variant to build against the shared `[rcvda_locator]`
component in rcvda-core once the dashboard is in use with the Task Force.

When picked up: confirm the live `[rcvda_locator]` pattern in rcvda-core first (shared component,
feed shape, dark-mode behaviour); decide whether the locator map replaces the dashboard's choropleth
panel or sits alongside the charts; and whether provision markers are point-level (per site) or
programme-level.

## N2. Bind the "16–18 context" school panels to held DfE source — DONE

**Status:** DONE — v0.1.9 (18 Dec 2026). Rebound to held DfE source with numerator + denominator per the WEB-PLATFORM.md display rule; completed the num/den retrofit begun in 0.1.8.

The three schools-context charts (KS4 destinations, FSM-ever vs persistent absence, overall absence by
year) were seeded from the FE+ deck figures, then rebound to the held DfE source files
(KS4 destination measures; school census; pupil absence) in a later data pass, the way the NEET and
claimant blocks already are, so they update with the DfE releases rather than the deck.

## N3. Provider withdrawal / programme-outcome data (depends on colleges)

**Status:** OUTSTANDING / blocked (external).

The provision overlay shows programme counts, not learner numbers or withdrawal/outcome data. The
latter would have to be requested from the colleges (ETC, the FE providers). Hold until that data is
sought; the provision data model can carry it when it arrives.

## N4. Resolve the destination-measures temp extracts (deferred — no download)

**Status:** DONE (30 Dec 2026) — the 16-19 Tees Valley extract (_ks5_tv*.csv) was filed into "Data/Department for Education (DfE)/Destination Measures/2024-25 16-19 Destination Measures (Tees Valley extract)/" with a DATA-MANIFEST (DfE EES source URL + SHA-256). The "decide" text below is superseded.

KS4 and 16-19 destination measures are the one dashboard source not in a durable DfE folder, but we already hold the data: a Tees Valley extract of the 16-19 release (~423MB, _ks5_tv*.csv) sits in the OneDrive "Claude outputs" folder; a KS4 extract was in the session workspace (ephemeral, now expired). The figures used are committed in tees-valley-neet/neet-data.json and the TVCA deck is filed as the reference. NO re-download is needed. On an unmetered connection, decide: either (a) move the existing "Claude outputs" 16-19 extract into "Data/Department for Education (DfE)/Destination Measures/" as the durable record (labelled a TV extract, DfE EES source URL in the manifest), or (b) discard it and rely on neet-data.json, pulling the full DfE release only if ever genuinely required.
