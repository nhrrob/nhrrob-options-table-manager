/**
 * App shell — gradient hero app bar + collapsible left nav + content slot.
 * Nav is registry-driven. See DESIGN.md §1.
 */
import { useState, useEffect } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

import Icon from './Icon';

const THEME_KEY = 'nhrotm-theme';
const COLLAPSED_KEY = 'nhrotm-nav-collapsed';

// A theme fixed for every NHR screen by another plugin: 'light', 'dark' or
// 'system'. When set, it wins over the saved choice and the toggle is hidden.
const FORCED = [ 'light', 'dark', 'system' ].includes( window.nhrUi?.theme )
	? window.nhrUi.theme
	: '';

export default function AppShell( {
	modules,
	active,
	onNavigate,
	title,
	children,
} ) {
	// Starts collapsed so the content area gets the extra width by default;
	// a saved preference below restores whichever state the user last left it in.
	const [ collapsed, setCollapsed ] = useState( true );
	const [ theme, setTheme ] = useState( '' ); // '' = follow OS

	useEffect( () => {
		try {
			const saved = window.localStorage.getItem( THEME_KEY );
			if ( saved === 'dark' || saved === 'light' ) {
				setTheme( saved );
			}
			const savedNav = window.localStorage.getItem( COLLAPSED_KEY );
			if ( savedNav === 'expanded' || savedNav === 'collapsed' ) {
				setCollapsed( savedNav === 'collapsed' );
			}
		} catch ( e ) {
			/* localStorage unavailable — fall back to the collapsed default. */
		}
	}, [] );

	const toggleTheme = () => {
		const prefersDark =
			window.matchMedia &&
			window.matchMedia( '(prefers-color-scheme: dark)' ).matches;
		const isDark = theme ? theme === 'dark' : prefersDark;
		const next = isDark ? 'light' : 'dark';
		setTheme( next );
		try {
			window.localStorage.setItem( THEME_KEY, next );
		} catch ( e ) {
			/* ignore persistence failure */
		}
	};

	let shown = theme;
	if ( FORCED ) {
		shown = FORCED === 'system' ? '' : FORCED;
	}
	const appClass =
		'nhrotm-app nhr-app' + ( collapsed ? ' is-collapsed' : '' );
	const appProps = shown ? { 'data-theme': shown } : {};

	const navItem = ( id, label, extraClass = '' ) => (
		<button
			key={ id }
			type="button"
			className={
				'nhrotm-nav__item' +
				extraClass +
				( id === active ? ' is-active' : '' )
			}
			aria-current={ id === active ? 'page' : undefined }
			title={ label }
			onClick={ () => onNavigate( id ) }
		>
			<Icon name={ id } className="nhrotm-nav__icon" />
			<span className="nhrotm-nav__label">{ label }</span>
		</button>
	);

	return (
		<div className={ appClass } { ...appProps }>
			<header className="nhrotm-appbar">
				<button
					type="button"
					className="nhrotm-appbar__btn nhrotm-appbar__icobtn"
					aria-label={
						collapsed
							? __(
									'Expand sidebar',
									'nhrrob-options-table-manager'
							  )
							: __(
									'Collapse sidebar',
									'nhrrob-options-table-manager'
							  )
					}
					onClick={ () =>
						setCollapsed( ( c ) => {
							const next = ! c;
							try {
								window.localStorage.setItem(
									COLLAPSED_KEY,
									next ? 'collapsed' : 'expanded'
								);
							} catch ( e ) {
								/* ignore persistence failure */
							}
							return next;
						} )
					}
				>
					<Icon name="collapse" size={ 16 } />
				</button>
				<span className="nhrotm-appbar__mark" aria-hidden="true">
					<Icon name="database" size={ 17 } />
				</span>
				<span className="nhrotm-appbar__title">{ title }</span>
				<span className="nhrotm-appbar__spacer"></span>
				{ ! FORCED && (
					<button
						type="button"
						className="nhrotm-appbar__btn nhrotm-appbar__icobtn"
						aria-label={ __(
							'Toggle dark theme',
							'nhrrob-options-table-manager'
						) }
						onClick={ toggleTheme }
					>
						<span aria-hidden="true">
							{ theme === 'dark' ? '☀' : '☾' }
						</span>
					</button>
				) }
			</header>

			<div className="nhrotm-body">
				<nav className="nhrotm-nav" aria-label={ title }>
					{ modules.map( ( m ) => navItem( m.id, m.label ) ) }
				</nav>

				<main className="nhrotm-content">
					<div className="nhrotm-screen" key={ active }>
						{ children }
					</div>
				</main>
			</div>
		</div>
	);
}
