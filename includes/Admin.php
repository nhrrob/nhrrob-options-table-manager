<?php
/**
 * Wires up the plugin's admin-side behaviour.
 *
 * @package Nhrotm\OptionsTableManager
 */

namespace Nhrotm\OptionsTableManager;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * The admin class
 */
class Admin extends App {


	/**
	 * Initialize the class
	 */
	public function __construct() {
		parent::__construct();

		$this->dispatch_actions();
	}

	/**
	 * Dispatch and bind actions
	 *
	 * @return void
	 */
	public function dispatch_actions() {
		add_filter( 'plugin_action_links', array( $this, 'plugin_actions_links' ), 10, 2 );
	}

	/**
	 * Add settings page link on plugins page
	 *
	 * @param array  $links Existing plugin action links.
	 * @param string $file  Plugin basename of the row being rendered.
	 *
	 * @return array
	 * @since 1.0.1
	 */
	public function plugin_actions_links( $links, $file ) {
		$nhrotm_plugin = plugin_basename( NHROTM_FILE );

		if ( $nhrotm_plugin === $file && current_user_can( 'manage_options' ) ) {
			// The screen's address under whichever menu it was registered in, so that menu item is highlighted.
			$url     = menu_page_url( $this->page_slug, false );
			$url     = '' !== $url ? $url : admin_url( "admin.php?page={$this->page_slug}" );
			$links[] = sprintf( '<a href="%s">%s</a>', esc_url( $url ), esc_html__( 'Database Cleaner', 'nhrrob-options-table-manager' ) );
		}

		return $links;
	}
}
