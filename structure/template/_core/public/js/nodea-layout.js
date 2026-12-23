/**
 * Nodea layout - Reimplemente les comportements AdminLTE utilises par les
 * applications generees, en vanilla JS par-dessus Bootstrap 5 (sans adminlte.min.js).
 * Spec : docs/phase2_bootstrap5_skin.md + docs/phase2_fixes.md + docs/phase2_fixes2.md
 *
 * - Toggle sidebar : a[data-widget="push-menu"] -> body.sidebar-collapse
 *   + persistance localStorage (cle "nodea_sidebar_preference", valeurs "close"/"open",
 *   meme logique que le script inline de main_layout.dust). Ecouteur delegue
 *   unique sur document -> idempotent, pas de double branchement.
 * - Treeview (widget AdminLTE) : clic sur a.nav-link dont le li.nav-item parent
 *   contient un ul.nav-treeview -> .menu-is-opening + .menu-open sur le li,
 *   comportement accordion (ferme les li.menu-open freres).
 * - Collapse cards : [data-card-widget="collapse"] -> .was-collapsed/.collapsed-card
 *   sur la .card parente + icone fa-minus/fa-plus.
 * - Shim de compatibilite BS4 -> BS5 : attributs data-* (data-toggle, data-target,
 *   data-dismiss, data-ride -> data-bs-*), renommages de classes (float-, ml-/mr-,
 *   pl-/pr-, text-right/left, form-group, badge badge-X) et deballage des
 *   .input-group-prepend/.input-group-append. Applique au chargement, via un
 *   MutationObserver (addedNodes uniquement) et via window.nodeaCompat(root).
 *   Pont jusqu'a la phase 5 (generator-pieces) : le generateur produit encore
 *   du markup BS4.
 */
(function () {
	'use strict';

	var SIDEBAR_PREF_KEY = 'nodea_sidebar_preference';

	/* ================================================================== */
	/* Shim de compatibilite markup BS4 -> BS5                            */
	/* ================================================================== */
	var BS4_TO_BS5_ATTRS = {
		'data-toggle': 'data-bs-toggle',
		'data-target': 'data-bs-target',
		'data-dismiss': 'data-bs-dismiss',
		'data-ride': 'data-bs-ride'
	};

	/* Renommages de classes BS4 -> BS5 appliques token par token.
	   Chaque entree : [regex sur le token, fonction de remplacement]. */
	var CLASS_RENAMES = [
		[/^float(-(sm|md|lg|xl))?-right$/, function (m) { return 'float' + (m[1] || '') + '-end'; }],
		[/^float(-(sm|md|lg|xl))?-left$/, function (m) { return 'float' + (m[1] || '') + '-start'; }],
		[/^ml(-(n?[0-5]|auto))?$/, function (m) { return 'ms' + (m[1] || ''); }],
		[/^mr(-(n?[0-5]|auto))?$/, function (m) { return 'me' + (m[1] || ''); }],
		[/^pl(-(n?[0-5]))?$/, function (m) { return 'ps' + (m[1] || ''); }],
		[/^pr(-(n?[0-5]))?$/, function (m) { return 'pe' + (m[1] || ''); }],
		[/^text-right$/, function () { return 'text-end'; }],
		[/^text-left$/, function () { return 'text-start'; }],
		[/^form-group$/, function () { return 'mb-3'; }]
	];

	function renameBs4Classes(element) {
		/* className n'est pas une string sur les elements SVG : on les ignore */
		if (typeof element.className !== 'string') return;
		var tokens = element.className.split(/\s+/).filter(Boolean);
		var changed = false;
		for (var i = 0; i < tokens.length; i++) {
			var token = tokens[i];
			for (var j = 0; j < CLASS_RENAMES.length; j++) {
				var match = token.match(CLASS_RENAMES[j][0]);
				if (match) {
					tokens[i] = CLASS_RENAMES[j][1](match);
					changed = true;
					break;
				}
			}
		}
		/* badge badge-X -> badge text-bg-X (BS5), UNIQUEMENT pour les
	   modificateurs de couleur Bootstrap 4 connus : les classes custom
	   comme .badge-version (stylees par nodea.css / theme) ne doivent
	   JAMAIS etre renommees. Sans doublon si text-bg-X deja present. */
		var BS4_BADGE_COLORS = ['primary', 'secondary', 'success', 'danger', 'warning', 'info', 'light', 'dark'];
		var hasBadge = tokens.indexOf('badge') !== -1;
		if (hasBadge) {
			for (var k = 0; k < tokens.length; k++) {
				var badgeMatch = tokens[k].match(/^badge-(\w+)$/);
				if (badgeMatch
					&& BS4_BADGE_COLORS.indexOf(badgeMatch[1]) !== -1
					&& tokens.indexOf('text-bg-' + badgeMatch[1]) === -1) {
					tokens[k] = 'text-bg-' + badgeMatch[1];
					changed = true;
				}
			}
		}
		if (changed) element.className = tokens.join(' ');
	}

	function unwrapInputGroupAddon(element) {
		/* .input-group-prepend / .input-group-append n'existe plus en BS5 :
		   on remonte les enfants a la place du wrapper dans le .input-group,
		   en conservant l'ordre (prepend avant, append apres). */
		var parent = element.parentNode;
		if (!parent) return;
		while (element.firstChild) {
			parent.insertBefore(element.firstChild, element);
		}
		parent.removeChild(element);
	}

	function translateBs4Attributes(element) {
		for (var oldAttr in BS4_TO_BS5_ATTRS) {
			var newAttr = BS4_TO_BS5_ATTRS[oldAttr];
			if (element.hasAttribute(oldAttr) && !element.hasAttribute(newAttr)) {
				element.setAttribute(newAttr, element.getAttribute(oldAttr));
			}
		}
	}

	function compatElement(element) {
		translateBs4Attributes(element);
		if (element.classList.contains('input-group-prepend') || element.classList.contains('input-group-append')) {
			unwrapInputGroupAddon(element);
		} else {
			renameBs4Classes(element);
		}
	}

	function nodeaCompat(root) {
		var scope = root;
		if (!scope) return;
		if (scope.nodeType === 9) scope = scope.body;
		if (!scope || scope.nodeType !== 1) return;
		compatElement(scope);
		/* Tous les descendants sont scannes (passe unique au chargement,
		   puis par noeud ajoute via l'observer : peu couteux). Parcours en
		   ordre inverse : les wrappers .input-group-prepend/append deballes
		   sont retires du DOM pendant l'iteration. */
		var candidates = scope.querySelectorAll('*');
		for (var i = candidates.length - 1; i >= 0; i--) {
			compatElement(candidates[i]);
		}
	}

	function initCompatObserver() {
		if (typeof MutationObserver === 'undefined') return;
		var observer = new MutationObserver(function (mutations) {
			for (var i = 0; i < mutations.length; i++) {
				var added = mutations[i].addedNodes;
				for (var j = 0; j < added.length; j++) {
					/* addedNodes uniquement : les changements d'attributs
					   (dont ceux du shim et de body) ne declenchent rien */
					nodeaCompat(added[j]);
				}
			}
		});
		observer.observe(document.body, { childList: true, subtree: true });
	}

	/* Expose pour les injections AJAX manuelles de contenu dust */
	window.nodeaCompat = nodeaCompat;

	/* ================================================================== */
	/* Comportements layout (ecouteurs delegues uniques sur document)     */
	/* ================================================================== */
	function toggleSidebar() {
		var collapsed = document.body.classList.toggle('sidebar-collapse');
		try {
			localStorage.setItem(SIDEBAR_PREF_KEY, collapsed ? 'close' : 'open');
		} catch (e) { /* localStorage indisponible : pas de persistance */ }
	}

	function toggleTreeview(navItem) {
		if (navItem.classList.contains('menu-open')) {
			navItem.classList.remove('menu-open');
			navItem.classList.remove('menu-is-opening');
			return;
		}
		/* Accordion AdminLTE : fermer les li.menu-open freres du meme niveau */
		var siblings = navItem.parentNode.children;
		for (var i = 0; i < siblings.length; i++) {
			if (siblings[i] !== navItem) {
				siblings[i].classList.remove('menu-open');
				siblings[i].classList.remove('menu-is-opening');
			}
		}
		navItem.classList.add('menu-is-opening');
		navItem.classList.add('menu-open');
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

	function initDelegatedListeners() {
		/* Un seul ecouteur delegue pour tous les comportements : jamais
		   re-branche par le MutationObserver ni par les injections DOM. */
		document.addEventListener('click', function (event) {
			/* Toggle sidebar (hamburger) */
			var sidebarToggle = event.target.closest('a[data-widget="push-menu"], a[data-widget="pushmenu"]');
			if (sidebarToggle) {
				event.preventDefault();
				toggleSidebar();
				return;
			}

			/* Collapse cards */
			var cardButton = event.target.closest('[data-card-widget="collapse"]');
			if (cardButton) {
				var card = cardButton.closest('.card');
				if (card) {
					event.preventDefault();
					collapseCard(card);
				}
				return;
			}

			/* Treeview (sous-menus de la sidebar) : a.nav-link dont le
			   li.nav-item parent contient un ul.nav-treeview direct */
			var navLink = event.target.closest('a.nav-link');
			if (navLink) {
				var navItem = navLink.closest('li.nav-item');
				if (navItem) {
					var treeviews = navItem.children;
					for (var i = 0; i < treeviews.length; i++) {
						if (treeviews[i].classList && treeviews[i].classList.contains('nav-treeview')) {
							event.preventDefault();
							toggleTreeview(navItem);
							return;
						}
					}
				}
			}
		});
	}

	function enableTransitions() {
		/* adminlte.min.js retirait body.hold-transition au chargement : cette
		   classe neutralise toutes les transitions de la sidebar (transition:
		   none !important dans le CSS AdminLTE vendore) pour eviter le flash
		   au premier rendu. On reproduit ce comportement une fois la page
		   chargee, apres une frame de rendu. */
		window.requestAnimationFrame(function () {
			document.body.classList.remove('hold-transition');
		});
	}

	function init() {
		nodeaCompat(document);
		initCompatObserver();
		initDelegatedListeners();
		enableTransitions();
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', init);
	} else {
		init();
	}
})();
