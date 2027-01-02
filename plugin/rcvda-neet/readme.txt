=== RCVDA NEET & Re-engagement ===
Contributors: RCVDA
Requires at least: 6.0
Tested up to: 6.6
Stable tag: 0.1.15
License: MIT

A living dashboard of 16–24 NEET, youth claimant demand and re-engagement provision across the five Tees Valley authorities.

== Description ==
Renders the Tees Valley NEET / re-engagement picture via the [rcvda_neet] shortcode: KPI tiles,
hand-built SVG charts (16–17 NEET+NK rate and trend, by age and sex, a composite-risk scatter, the
18–24 claimant rate and count, KS4 destinations, structural disadvantage and absence) and a
GSS-keyed choropleth of need (16–24 claimant rate) with the re-engagement provision overlay —
providers shown as programme donuts split NEET / at-risk / both — and a need-vs-provision table.

Data is read live from the public open-data repo rcvda/tees-valley-neet over the jsDelivr CDN, with a
bundled copy inside the plugin as an automatic fallback. New DfE participation/NEET and ONS claimant
releases are folded into that repo, so the dashboard stays current with no change to the site.

Borough identity colours come from rcvda-core's shared Tees Valley colour tokens (so the scale is
consistent estate-wide and tracks dark mode); non-identity series use the UK Government Analysis
Function accessible palette, and the need choropleth uses a single-hue Analysis-Function grey
sequential on a fixed light map plate. No external JavaScript libraries are used.

== Shortcode ==
[rcvda_neet]                      — the Tees Valley dashboard, live
[rcvda_neet source="bundled"]     — self-contained from the bundled copy (no external request)
[rcvda_neet ref="v0.1.0"]         — pin live data to a specific git ref
[rcvda_neet title="none"]         — suppress the masthead heading

== Changelog ==

= 0.1.15 =
On phones the boroughs panel now scrolls away with the page instead of staying fixed over the charts. Tablets and computers are unchanged.

= 0.1.14 =
Re-engagement provision locator map: a new [rcvda_neet_provision_map] shortcode. Glossary explanations stay inside the window on phones and near the right-hand edge.

= 0.1.13 =
Structural disadvantage panel: dashed England lines for FSM-ever (28.0%) and persistent absence (18.1%), with pupil counts in the rollover. England figures now held to one decimal place, matching the boroughs. Source lines and charts now start at the same height across each row of panels, as on the suspensions dashboard.

= 0.1.12 =
By-sex panel wording corrected: males are more likely to be NEET or not known in four of the five authorities, and level in Stockton.

= 0.1.11 =
By-sex panel now lists female first and uses the DESIGN.md sex colours: female dark blue, male turquoise.

= 0.1.10 =
16–18 NEET headline reshaped to show known-to-be-NEET and not-known as components with the combined NEET-or-not-known rate on top (the cross-authority comparator). New panels: 16–17 NEET by SEND (2025); destinations after 16–19 study (post-18, DfE 16–19 destination measures 2023/24) alongside the relabelled Year 11 (KS4) destinations; and 18–24 economic activity (ONS LFS/APS table A06, year to June 2026). Historic NEET trend extended back to 2019. All new figures carry numerator and denominator.
= 0.1.9 =
Schools panels rebound to published sources, each percentage now carrying its numerator and denominator per the WEB-PLATFORM.md display rule (completing the item deferred in 0.1.8): KS4 destinations (state-funded mainstream, LA cohort, 2023/24), FSM-ever (FSM6) and persistent absence (school census and pupil absence 2024/25), and the overall-absence-by-year trend (sessions missed of sessions possible). England comparators corrected to the published figures (FSM6 28%, persistent absence 18%, FE 36%); KS4 source year corrected to 2023/24.
= 0.1.8 =
Tees Valley whole-area figures across the comparison charts and the need-vs-provision table (navy, per DESIGN.md): a population-weighted rate on the NEET and claimant rate bars and the age/sex breakdowns, an average line on the youth claimant trend, and a total row on the provision table. The borough key's "all" chip is now "Tees Valley". Every percentage now carries its published numerator and denominator ("7.1% / 368 of 5,177 young people"), read from the data payload per the WEB-PLATFORM.md dashboard display rule — the Tees Valley figures are true sum-of-numerators over sum-of-denominators, no longer derived in the browser. Chart titles gain Current/Historic framing; the footer notes each source's refresh cadence. (Schools panels unchanged pending their source rebind.)
= 0.1.4 =
Section bands with icons; the borough key now filters the whole dashboard by authority; clickable legend toggles; a glossary panel and a data-source/licence footer; charts reflow on resize.

= 0.1.1 =
Masthead no longer renders its own title by default, so the page title stands alone (pass a title attribute to show one); the lede runs full width; and each chart's source line links to its DfE / ONS-Nomis release.

= 0.1.0 =
Initial release. KPI tiles, ten inline-SVG charts and the GSS-keyed need choropleth with the provider
provision overlay and need-vs-provision table, read live from rcvda/tees-valley-neet with a bundled
fallback. Analysis-Function palette for non-identity series; single-hue AF grey sequential for the
need fill.
