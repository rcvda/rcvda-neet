<?php
/**
 * Plugin Name:       RCVDA NEET & Re-engagement
 * Description:       Living dashboard of 16–24 NEET, youth claimant demand and re-engagement provision across the five Tees Valley authorities, via the [rcvda_neet] shortcode. KPI tiles, hand-built SVG charts (NEET+NK rate, trend, by age, by sex, risk, claimant rate and count, KS4 destinations, disadvantage, absence) and a GSS-keyed choropleth of need with the provider provision overlay and a need-vs-provision table — read live from the public open-data repo over the jsDelivr CDN, with automatic fallback to a bundled copy. Data lives in rcvda/tees-valley-neet.
 * Version:           0.1.3
 * Author:            RCVDA
 * License:           GPL-2.0-or-later
 * Text Domain:       rcvda-neet
 * Update URI:        https://github.com/rcvda/rcvda-neet
 * Primary Branch:    main
 * Release Asset:     true
 */

if ( ! defined( 'ABSPATH' ) ) { exit; }

define( 'RCVDA_NEET_VER', '0.1.3' );
define( 'RCVDA_NEET_URL', plugin_dir_url( __FILE__ ) );
define( 'RCVDA_NEET_DIR', plugin_dir_path( __FILE__ ) );

/**
 * Default git ref (branch or release tag) used to build the live jsDelivr URLs.
 *
 * The data repo is rebuilt on `main` whenever a new DfE/claimant release lands,
 * so 'main' is the right default; jsDelivr caches a branch for up to ~12h.
 * Override per-dashboard with the `ref` shortcode attribute, or globally with
 * the `rcvda_neet_ref` filter.
 */
function rcvda_neet_default_ref() {
	return apply_filters( 'rcvda_neet_ref', 'main' );
}

/**
 * Registry of datasets this dashboard can render, keyed by a short slug.
 *
 * Each entry names a PUBLIC GitHub repo and the paths, within it, to the data
 * payload (figures JSON) and the boundary geometry (GSS-keyed GeoJSON). Add more
 * datasets with the `rcvda_neet_datasets` filter — no change to this file needed.
 */
function rcvda_neet_datasets() {
	$datasets = array(
		'tees-valley' => array(
			'repo'  => 'rcvda/tees-valley-neet',
			'data'  => 'data/neet-data.json',
			'geo'   => 'data/geo/tv-boroughs.geojson',
			'label' => 'Tees Valley',
		),
	);
	return apply_filters( 'rcvda_neet_datasets', $datasets );
}

/**
 * Build a jsDelivr CDN URL for a repo file at a given ref.
 *
 * jsDelivr mirrors public GitHub repos from a CDN with permissive CORS — the
 * correct way to reference a repo file from a production front end.
 */
function rcvda_neet_cdn_url( $repo, $path, $ref = '' ) {
	$ref = $ref ? $ref : rcvda_neet_default_ref();
	return sprintf( 'https://cdn.jsdelivr.net/gh/%s@%s/%s', $repo, rawurlencode( $ref ), ltrim( $path, '/' ) );
}

/**
 * Register (but do not enqueue) assets. Enqueued on demand by the shortcode.
 */
function rcvda_neet_register_assets() {
	wp_register_style(
		'rcvda-neet',
		RCVDA_NEET_URL . 'assets/css/neet.css',
		array(),
		RCVDA_NEET_VER
	);
	wp_register_script(
		'rcvda-neet',
		RCVDA_NEET_URL . 'assets/js/neet.js',
		array(),
		RCVDA_NEET_VER,
		true
	);
}
add_action( 'init', 'rcvda_neet_register_assets' );

/**
 * [rcvda_neet data="tees-valley" source="live" ref="" title=""]
 *
 * data   — dataset slug from the registry (default "tees-valley").
 * source — "live" (default): load from the jsDelivr CDN, falling back to the
 *          copies bundled inside the plugin if the CDN is unreachable. "bundled":
 *          use only the bundled copies — self-contained, zero external request.
 * ref    — git branch or release tag for live data (default: filterable "main").
 * title  — heading shown in the dashboard masthead. Default is none: the dashboard renders no title of its own, so the WordPress page title stands alone. Pass a value to show a masthead heading (e.g. when embedding on a page with no heading of its own).
 */
function rcvda_neet_shortcode( $atts ) {
	$atts = shortcode_atts(
		array(
			'data'   => 'tees-valley',
			'source' => 'live',
			'ref'    => '',
			'title'  => '',
		),
		$atts,
		'rcvda_neet'
	);

	wp_enqueue_style( 'rcvda-neet' );
	wp_enqueue_script( 'rcvda-neet' );

	$datasets = rcvda_neet_datasets();
	$data     = trim( $atts['data'] );
	$set      = isset( $datasets[ $data ] ) ? $datasets[ $data ] : null;
	$source   = ( 'bundled' === strtolower( $atts['source'] ) ) ? 'bundled' : 'live';

	$bundled_data  = RCVDA_NEET_URL . 'assets/data/neet-data.json';
	$bundled_geo   = RCVDA_NEET_URL . 'assets/data/geo/tv-boroughs.geojson';
	$bundled_gloss = RCVDA_NEET_URL . 'assets/data/glossary/rcvda.json';

	if ( $set && 'live' === $source ) {
		$src  = rcvda_neet_cdn_url( $set['repo'], $set['data'], $atts['ref'] );
		$fb   = $bundled_data;
		$gsrc = rcvda_neet_cdn_url( $set['repo'], $set['geo'], $atts['ref'] );
		$gfb  = $bundled_geo;
		$glsrc = rcvda_neet_cdn_url( 'rcvda/rcvda-glossary', 'build/rcvda/glossary.json', 'main' );
		$glfb  = $bundled_gloss;
	} else {
		$src  = $bundled_data; $fb  = '';
		$gsrc = $bundled_geo;  $gfb = '';
		$glsrc = $bundled_gloss; $glfb = '';
	}

	$title = trim( $atts['title'] );
	if ( 'none' === strtolower( $title ) ) {
		$title = '';
	}
	$area = ( $set && isset( $set['label'] ) ) ? $set['label'] : 'Tees Valley';

	static $n = 0;
	$n++;
	$id = 'rcvda-neet-' . $n;

	return sprintf(
		'<div class="rcvda-neet" id="%s" data-src="%s" data-fallback="%s" data-geo="%s" data-geo-fallback="%s" data-gloss="%s" data-gloss-fallback="%s" data-title="%s" data-area="%s"></div>',
		esc_attr( $id ),
		esc_url( $src ),
		esc_url( $fb ),
		esc_url( $gsrc ),
		esc_url( $gfb ),
		esc_url( $glsrc ),
		esc_url( $glfb ),
		esc_attr( $title ),
		esc_attr( $area )
	);
}
add_shortcode( 'rcvda_neet', 'rcvda_neet_shortcode' );
