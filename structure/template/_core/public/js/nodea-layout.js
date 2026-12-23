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
 *
 * - Shim de compatibilite BS4 -> BS5 (docs/phase2_fixes.md) : le generateur
 *   produit encore du markup Bootstrap 4 (data-toggle, data-target, data-dismiss,
 *   data-ride) que Bootstrap 5 ignore. Ces attributs sont traduits a la volee
 *   vers leurs equivalents data-bs-* : au chargement de la page, via un
 *   MutationObserver sur le DOM, et via window.nodeaCompat(root) utilisable
 *   apres chaque injection AJAX. Pont jusqu'a la phase 5 (generator-pieces).
 */
(function () {
	'use strict';

	var SIDEBAR_PREF_KEY = 'nodea_sidebar_preference';

	/* ------------------------------------------------------------------ */
	/* Shim de compatibilite markup BS4 -> BS5                            */
	/* ------------------------------------------------------------------ */
	var BS4_TO_BS5_ATTRS = {
		'data-toggle': 'data-bs-toggle',
		'data-target': 'data-bs-target',
		'data-dismiss': 'data-bs-dismiss',
		'data-ride': 'data-bs-ride'
	};
	var BS4_SELECTOR = '[data-toggle], [data-target], [data-dismiss], [data-ride]';

	function translateBs4Attributes(element) {
		for (var oldAttr in BS4_TO_BS5_ATTRS) {
			var newAttr = BS4_TO_BS5_ATTRS[oldAttr];
			if (element.hasAttribute(oldAttr) && !element.hasAttribute(newAttr)) {
				element.setAttribute(newAttr, element.getAttribute(oldAttr));
			}
		}
	}

	function nodeaCompat(root) {
		var scope = root;
		if (!scope) return;
		if (scope.nodeType === 9) scope = scope.body;
		if (!scope || scope.nodeType !== 1) return;
		translateBs4Attributes(scope);
		var candidates = scope.querySelectorAll(BS4_SELECTOR);
		for (var i = 0; i < candidates.length; i++) {
			translateBs4Attributes(candidates[i]);
		}
	}

	function initCompatObserver() {
		if (typeof MutationObserver === 'undefined') return;
		var observer = new MutationObserver(function (mutations) {
			for (var i = 0; i < mutations.length; i++) {
				var added = mutations[i].addedNodes;
				for (var j = 0; j < added.length; j++) {
					nodeaCompat(added[j]);
				}
			}
		});
		observer.observe(document.body, { childList: true, subtree: true });
	}

	/* Expose pour les injections AJAX manuelles de contenu dust */
	window.nodeaCompat = nodeaCompat;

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
		nodeaCompat(document);
		initCompatObserver();
		initSidebarToggle();
		initCardCollapse();
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', init);
	} else {
		init();
	}
})();
