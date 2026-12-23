/**
 * Nodea layout - Reimplemente les comportements AdminLTE utilises par les
 * applications generees, en vanilla JS par-dessus Bootstrap 5 (sans adminlte.min.js).
 * Spec : docs/phase2_bootstrap5_skin.md (phase 2 de la sortie d'AdminLTE).
 *
 * - Toggle sidebar : a[data-widget="push-menu"] -> body.sidebar-collapse
 *   + persistance localStorage (cle "nodea_sidebar_preference", valeurs "close"/"open",
 *   meme logique que le script inline de main_layout.dust)
 * - Collapse cards : [data-card-widget="collapse"] -> .was-collapsed sur la .card
 *   parente + icone fa-minus / fa-plus
 * Les dropdowns sont gerees nativement par Bootstrap 5 (data-bs-toggle="dropdown").
 */
(function () {
	'use strict';

	var SIDEBAR_PREF_KEY = 'nodea_sidebar_preference';

	function toggleSidebar() {
		var collapsed = document.body.classList.toggle('sidebar-collapse');
		try {
			localStorage.setItem(SIDEBAR_PREF_KEY, collapsed ? 'close' : 'open');
		} catch (e) { /* localStorage indisponible : pas de persistance */ }
	}

	function initSidebarToggle() {
		var triggers = document.querySelectorAll('a[data-widget="push-menu"], a[data-widget="pushmenu"]');
		if (!triggers.length) return;
		triggers.forEach(function (trigger) {
			trigger.addEventListener('click', function (event) {
				event.preventDefault();
				toggleSidebar();
			});
		});
	}

	function collapseCard(card) {
		var wasCollapsed = card.classList.toggle('was-collapsed');
		card.classList.toggle('collapsed-card', wasCollapsed);
		var button = card.querySelector('[data-card-widget="collapse"]');
		if (button) {
			var icon = button.querySelector('i');
			if (icon) {
				if (wasCollapsed) {
					icon.classList.remove('fa-minus');
					icon.classList.add('fa-plus');
				} else {
					icon.classList.remove('fa-plus');
					icon.classList.add('fa-minus');
				}
			}
		}
	}

	function initCardCollapse() {
		document.addEventListener('click', function (event) {
			var button = event.target.closest('[data-card-widget="collapse"]');
			if (!button) return;
			var card = button.closest('.card');
			if (!card) return;
			event.preventDefault();
			collapseCard(card);
		});
	}

	function init() {
		initSidebarToggle();
		initCardCollapse();
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', init);
	} else {
		init();
	}
})();
