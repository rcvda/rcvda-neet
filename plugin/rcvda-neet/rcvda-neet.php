<?php
/**
 * Plugin Name:       RCVDA NEET & Re-engagement
 * Description:       Living dashboard of 16–24 NEET, youth claimant demand and re-engagement provision across the five Tees Valley authorities, via the [rcvda_neet] shortcode. KPI tiles, hand-built SVG charts (NEET+NK rate, trend, by age, by sex, risk, claimant rate and count, KS4 destinations, disadvantage, absence) and a GSS-keyed choropleth of need with the provider provision overlay and a need-vs-provision table — read live from the public open-data repo over the jsDelivr CDN, with automatic fallback to a bundled copy. Data lives in rcvda/tees-valley-neet.
 * Version:           0.1.14
 * Author:            RCVDA
 * License:           MIT
 * Text Domain:       rcvda-neet
 * GitHub Plugin URI: rcvda/rcvda-neet
 * Primary Branch:    main
 * Release Asset:     true
 */

if ( ! defined( 'ABSPATH' ) ) { exit; }

define( 'RCVDA_NEET_VER', '0.1.14' );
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

/**
 * Server-side provision node: fetch the dataset's provision data (live jsDelivr
 * CDN first, bundled copy as fallback), cached as a transient. Mirrors the
 * shortcode's live/bundled resolution so the locator feed stays single-sourced
 * on tees-valley-neet's neet-data.json rather than duplicating the provision
 * figures into a second artifact.
 *
 * @param string $ref Git ref (branch or release tag). Default: filterable main.
 * @return array The provision node ({ source, providers, linked }) or empty.
 */
function rcvda_neet_provision_node( $ref = '' ) {
	$ref    = $ref ? $ref : rcvda_neet_default_ref();
	$key    = 'rcvda_neet_prov_' . md5( (string) $ref );
	$cached = get_transient( $key );
	if ( false !== $cached ) {
		return $cached;
	}

	$sets = rcvda_neet_datasets();
	$set  = isset( $sets['tees-valley'] ) ? $sets['tees-valley'] : null;
	$json = '';
	if ( $set ) {
		$resp = wp_remote_get(
			rcvda_neet_cdn_url( $set['repo'], $set['data'], $ref ),
			array( 'timeout' => 8 )
		);
		if ( ! is_wp_error( $resp ) && 200 === (int) wp_remote_retrieve_response_code( $resp ) ) {
			$json = (string) wp_remote_retrieve_body( $resp );
		}
	}
	if ( '' === $json ) {
		$bundled = RCVDA_NEET_DIR . 'assets/data/neet-data.json';
		if ( is_readable( $bundled ) ) {
			$json = (string) file_get_contents( $bundled );
		}
	}

	$data = $json ? json_decode( $json, true ) : null;
	$prov = ( is_array( $data ) && isset( $data['provision'] ) && is_array( $data['provision'] ) )
		? $data['provision']
		: array();

	set_transient( $key, $prov, 6 * HOUR_IN_SECONDS );
	return $prov;
}

/**
 * Provision-type vocabulary — mirrors the dashboard's own TAG map in neet.js
 * (NEET / at-risk / both) so the locator map and the choropleth panel read the
 * same colours and labels.
 *
 * @return array<string,array{label:string,color:string}>
 */
function rcvda_neet_provision_types() {
	return array(
		'neet'   => array(
			'label' => __( 'NEET', 'rcvda-neet' ),
			'color' => '#1f6fb2',
		),
		'atrisk' => array(
			'label' => __( 'At risk', 'rcvda-neet' ),
			'color' => '#e68a00',
		),
		'both'   => array(
			'label' => __( 'Both', 'rcvda-neet' ),
			'color' => '#2e8b4e',
		),
	);
}

/**
 * Reshape the provision node into the [rcvda_locator] feed contract
 * { facets, points, credit }.
 *
 * One point per provider (provider-level markers — the provision data holds one
 * campus coordinate and a programme list per provider, not per-site points),
 * coloured by the fixed DESIGN.md borough colour consumed from rcvda-core's
 * rcvda_borough_scale(). Provision type (NEET / at-risk / both) is a multi-value
 * filter facet, and the provider's programmes are listed in the popup. Learner
 * numbers / withdrawal data are not held (see Outstanding_Actions N3), so the
 * markers carry programme detail only.
 *
 * @param string $ref Git ref. Default: filterable main.
 * @return array{facets:array,points:array,credit:string}
 */
function rcvda_neet_provision_feed( $ref = '' ) {
	$prov      = rcvda_neet_provision_node( $ref );
	$providers = ( isset( $prov['providers'] ) && is_array( $prov['providers'] ) ) ? $prov['providers'] : array();
	$types     = rcvda_neet_provision_types();

	$by_gss = function_exists( 'rcvda_borough_by_gss' ) ? rcvda_borough_by_gss() : array(
		'E06000005' => 'darlington',
		'E06000001' => 'hartlepool',
		'E06000002' => 'middlesbrough',
		'E06000003' => 'redcar-cleveland',
		'E06000004' => 'stockton',
	);
	$scale = function_exists( 'rcvda_borough_scale' ) ? rcvda_borough_scale() : array();

	$points           = array();
	$boroughs_present = array();
	foreach ( $providers as $pr ) {
		if ( ! isset( $pr['lat'], $pr['lng'], $pr['name'] ) ) {
			continue;
		}
		$gss   = isset( $pr['gss'] ) ? (string) $pr['gss'] : '';
		$slug  = isset( $by_gss[ $gss ] ) ? $by_gss[ $gss ] : '';
		$bname = ( '' !== $slug && isset( $scale[ $slug ]['name'] ) ) ? $scale[ $slug ]['name'] : $gss;
		$bhex  = ( '' !== $slug && isset( $scale[ $slug ]['hex'] ) ) ? $scale[ $slug ]['hex'] : '#2A3B72';
		if ( '' !== $slug ) {
			$boroughs_present[ $slug ] = true;
		}

		$programmes = ( isset( $pr['programmes'] ) && is_array( $pr['programmes'] ) ) ? $pr['programmes'] : array();
		$ptypes     = array();
		$lines      = array();
		foreach ( $programmes as $pg ) {
			$t  = isset( $pg['t'] ) ? (string) $pg['t'] : '';
			$nm = isset( $pg['n'] ) ? (string) $pg['n'] : '';
			if ( '' !== $t ) {
				$ptypes[ $t ] = true;
			}
			if ( '' !== $nm ) {
				$tl      = isset( $types[ $t ] ) ? $types[ $t ]['label'] : $t;
				$lines[] = ( '' !== $tl ) ? $nm . ' — ' . $tl : $nm;
			}
		}
		$ptypes = array_keys( $ptypes );

		$badges = array();
		foreach ( $ptypes as $t ) {
			$badges[] = array( 'label' => isset( $types[ $t ] ) ? $types[ $t ]['label'] : $t );
		}

		$points[] = array(
			'id'     => ( isset( $pr['short'] ) && '' !== $pr['short'] ) ? (string) $pr['short'] : sanitize_title( (string) $pr['name'] ),
			'name'   => (string) $pr['name'],
			'lat'    => (float) $pr['lat'],
			'lng'    => (float) $pr['lng'],
			'color'  => $bhex,
			'town'   => $bname,
			'facets' => array(
				'borough' => $slug,
				'type'    => $ptypes,
			),
			'badges' => $badges,
			'lines'  => $lines,
		);
	}

	// Facets — borough first (the locator CSS also orders it first), then type.
	$borough_opts = array();
	foreach ( $scale as $slug => $b ) {
		if ( 'tv-navy' === $slug || empty( $boroughs_present[ $slug ] ) ) {
			continue;
		}
		$borough_opts[] = array(
			'value' => $slug,
			'label' => $b['name'],
			'color' => $b['hex'],
		);
	}
	$type_opts = array();
	foreach ( $types as $tk => $t ) {
		$type_opts[] = array(
			'value' => $tk,
			'label' => $t['label'],
			'color' => $t['color'],
		);
	}

	$facets = array();
	if ( $borough_opts ) {
		$facets[] = array(
			'key'       => 'borough',
			'label'     => __( 'Borough', 'rcvda-neet' ),
			'all_label' => __( 'All boroughs', 'rcvda-neet' ),
			'options'   => $borough_opts,
		);
	}
	if ( $type_opts ) {
		$facets[] = array(
			'key'       => 'type',
			'label'     => __( 'Provision', 'rcvda-neet' ),
			'all_label' => __( 'All provision', 'rcvda-neet' ),
			'options'   => $type_opts,
		);
	}

	$source = isset( $prov['source'] ) ? (string) $prov['source'] : '';
	$credit = esc_html__( 'Re-engagement provision', 'rcvda-neet' );
	if ( '' !== $source ) {
		$credit .= ': ' . esc_html( $source );
	}
	$credit .= '. ' . esc_html__( 'Data: RCVDA, tees-valley-neet (CC BY 4.0).', 'rcvda-neet' );

	return array(
		'facets' => $facets,
		'points' => $points,
		'credit' => $credit,
	);
}

add_action( 'rest_api_init', 'rcvda_neet_register_provision_feed' );
/**
 * Register GET /wp-json/rcvda-neet/v1/provision — the locator feed for the
 * re-engagement provision map. Public, read-only.
 *
 * @return void
 */
function rcvda_neet_register_provision_feed() {
	register_rest_route(
		'rcvda-neet/v1',
		'/provision',
		array(
			'methods'             => 'GET',
			'permission_callback' => '__return_true',
			'callback'            => 'rcvda_neet_provision_feed_rest',
			'args'                => array(
				'ref' => array( 'sanitize_callback' => 'sanitize_text_field' ),
			),
		)
	);
}

/**
 * REST handler for the provision feed.
 *
 * @param WP_REST_Request $request REST request.
 * @return WP_REST_Response
 */
function rcvda_neet_provision_feed_rest( $request ) {
	$ref = (string) $request->get_param( 'ref' );
	return rest_ensure_response( rcvda_neet_provision_feed( $ref ) );
}

add_shortcode( 'rcvda_neet_provision_map', 'rcvda_neet_provision_map_shortcode' );
/**
 * [rcvda_neet_provision_map ref="" height="560" layout="split"]
 *
 * The re-engagement provision map — an alternative view of the provision the
 * dashboard also renders as a bespoke SVG choropleth panel. A thin wrapper over
 * the shared [rcvda_locator] component (rcvda-core), fed by this plugin's own
 * provision feed, with the five Tees Valley boroughs outlined in their DESIGN.md
 * colours as the context layer. Place it alongside [rcvda_neet] on the dashboard
 * page; the choropleth panel is unaffected.
 *
 * @param array $atts Shortcode attributes.
 * @return string
 */
function rcvda_neet_provision_map_shortcode( $atts ) {
	$atts = shortcode_atts(
		array(
			'ref'    => '',
			'height' => 560,
			'layout' => 'split',
		),
		$atts,
		'rcvda_neet_provision_map'
	);

	if ( ! shortcode_exists( 'rcvda_locator' ) ) {
		return '';
	}

	$ref  = trim( (string) $atts['ref'] );
	$feed = rest_url( 'rcvda-neet/v1/provision' );
	if ( '' !== $ref ) {
		$feed = add_query_arg( 'ref', rawurlencode( $ref ), $feed );
	}

	$inner = sprintf(
		'[rcvda_locator feed="%s" boundary="tees-valley-boroughs-outlined" layout="%s" height="%d" label="%s"]',
		esc_url_raw( $feed ),
		( 'stacked' === strtolower( (string) $atts['layout'] ) ) ? 'stacked' : 'split',
		max( 240, (int) $atts['height'] ),
		esc_attr__( 'Map of re-engagement provision across the Tees Valley boroughs', 'rcvda-neet' )
	);

	return do_shortcode( $inner );
}
