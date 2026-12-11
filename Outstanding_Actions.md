# RCVDA NEET & Re-engagement — Outstanding Actions

Plugin-level tracker for `rcvda-neet` (per the Web Platform split convention: plugin items live in the
plugin's own repo, not the platform-wide tracker). Numbers are local to this file (**N** prefix).

**Last updated:** 11 December 2026 — initial release (0.1.0); N1 logged.

## N1. Locator-style re-engagement provision map (deferred) — owner decision taken

**Status:** OUTSTANDING / deferred (logged 11 Dec 2026).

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

## N2. Bind the "16–18 context" school panels to held DfE source (deferred)

**Status:** OUTSTANDING / deferred.

The three schools-context charts (KS4 destinations, FSM-ever vs persistent absence, overall absence by
year) are currently seeded from the FE+ deck figures. Re-bind them to the held DfE source files
(KS4 destination measures; school census; pupil absence) in a later data pass, the way the NEET and
claimant blocks already are, so they update with the DfE releases rather than the deck.

## N3. Provider withdrawal / programme-outcome data (depends on colleges)

**Status:** OUTSTANDING / blocked (external).

The provision overlay shows programme counts, not learner numbers or withdrawal/outcome data. The
latter would have to be requested from the colleges (ETC, the FE providers). Hold until that data is
sought; the provision data model can carry it when it arrives.
